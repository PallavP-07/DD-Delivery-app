import React, { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { View, Text, Pressable } from "react-native";
import * as SecureStore from "expo-secure-store";

import { useAuthStore } from "../../store/authStore";
import { useAgentStore } from "../../store/agentStore";
import { ensureSessionBootstrap } from "../../service/sessionBootstrap";
import AppLoader from "../common/AppLoader";
import { fs } from "../../utils/scale";

// Roles returned by your backend.
const REGULAR_AGENT_TYPES = new Set(["regular", "home_chef", "restaurant"]);

const TIFFIN_AGENT_TYPES = new Set(["tiffin"]);

// IMPORTANT: These paths must match the actual folders inside app/.
const ROUTES = {
  language: "/select-language-screen",
  login: "/(auth)/login",
  regular: "/(tabs)/orders",
  tiffin: "/(tiffin-tabs)/orders",
};

const ONBOARDING_ROUTES = {
  TERMS: "/(common)/term-condition",
  PREFERRED_LOCATION: "/(common)/location-picker",
  ONBOARDING: "/(onboard)",
  UNDER_REVIEW: "/(common)/verification-screen",
};

const LOG_PREFIX = "[AgentRouteGuard]";

function normalizeTypes(deliveryType) {
  return [
    ...new Set(
      String(deliveryType ?? "")
        .split(",")
        .map((type) => type.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

function ErrorScreen({ title, message, onRetry, retryLabel = "Try again" }) {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
      }}
    >
      <Text style={{ fontSize: fs(18), fontWeight: "700" }}>{title}</Text>

      <Text style={{ textAlign: "center", marginTop: 10 }}>{message}</Text>

      {onRetry ? (
        <Pressable
          onPress={onRetry}
          style={{
            marginTop: 20,
            backgroundColor: "#16834A",
            borderRadius: 12,
            paddingVertical: 12,
            paddingHorizontal: 20,
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
            {retryLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function AgentRouteGuard({ expectedType, children }) {
  const hydrated = useAuthStore((state) => state.hydrated);
  const token = useAuthStore((state) => state.token);

  const [retryKey, setRetryKey] = useState(0);
  const [result, setResult] = useState({ state: "loading" });

  const normalizedExpectedType = String(expectedType ?? "")
    .trim()
    .toLowerCase();

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      if (!hydrated) {
        console.log(`${LOG_PREFIX} Waiting for auth hydration`);
        return;
      }

      setResult({ state: "loading" });

      try {
        const language = await SecureStore.getItemAsync("LANGUAGE");

        if (!active) return;

        if (!language) {
          setResult({
            state: "redirect",
            route: ROUTES.language,
          });
          return;
        }

        const currentToken = useAuthStore.getState().token;

        if (!currentToken) {
          setResult({
            state: "redirect",
            route: ROUTES.login,
          });
          return;
        }

        console.log(`${LOG_PREFIX} Bootstrap started`, {
          expectedType: normalizedExpectedType,
        });

        await ensureSessionBootstrap();

        if (!active) return;

        // Always read fresh state after asynchronous bootstrap.
        const latestAuth = useAuthStore.getState();
        const latestAgent = useAgentStore.getState();

        if (!latestAuth.token) {
          setResult({
            state: "redirect",
            route: ROUTES.login,
          });
          return;
        }

        if (!latestAgent.profile) {
          setResult({
            state: "error",
            message: "Agent profile is unavailable after bootstrap.",
          });
          return;
        }

        setResult({ state: "ready" });
      } catch (error) {
        if (!active) return;

        const message = String(
          error?.message ||
            error?.response?.data?.message ||
            "Unable to verify your account.",
        );

        console.error(`${LOG_PREFIX} Bootstrap failed`, {
          message,
          status: error?.response?.status,
        });

        if (message === "SESSION_EXPIRED" || error?.response?.status === 401) {
          setResult({
            state: "redirect",
            route: ROUTES.login,
          });
        } else {
          setResult({
            state: "error",
            message,
          });
        }
      }
    }

    verifyAccess();

    return () => {
      active = false;
    };
  }, [hydrated, token, retryKey, normalizedExpectedType]);

  // 2. Wait until authentication has hydrated.
  if (!hydrated) {
    return <AppLoader label="Loading authentication..." />;
  }

  if (result.state === "loading") {
    return <AppLoader label="Verifying account..." />;
  }

  if (result.state === "redirect") {
    console.warn(`${LOG_PREFIX} Redirect`, {
      destination: result.route,
    });

    return <Redirect href={result.route} />;
  }

  if (result.state === "error") {
    return (
      <ErrorScreen
        title="Unable to verify access"
        message={result.message || "Check your connection and retry."}
        onRetry={() => {
          setResult({ state: "loading" });
          setRetryKey((value) => value + 1);
        }}
      />
    );
  }

  // Read current store values rather than relying only on the bootstrap
  // effect's initial render.
  const latestAuth = useAuthStore.getState();
  const latestAgent = useAgentStore.getState();

  const currentToken = latestAuth.token;
  const currentProfile = latestAgent.profile;
  const currentStatus = latestAuth.currentScreen;
  const currentDeliveryType = currentProfile?.personal_info?.delivery_type;

  const currentTypes = normalizeTypes(currentDeliveryType);

  const currentIsTiffin = currentTypes.some((type) =>
    TIFFIN_AGENT_TYPES.has(type),
  );

  const currentIsRegular = currentTypes.some((type) =>
    REGULAR_AGENT_TYPES.has(type),
  );

  const currentExpectedType = String(expectedType ?? "")
    .trim()
    .toLowerCase();

  const currentRoleIsValid =
    (currentExpectedType === "regular" && currentIsRegular) ||
    (currentExpectedType === "tiffin" && currentIsTiffin);

  if (!currentToken) {
    return <Redirect href={ROUTES.login} />;
  }

  if (!currentProfile) {
    return <Redirect href="/" />;
  }

  // 3. Onboarding and verification states take priority.
  if (currentStatus && ONBOARDING_ROUTES[currentStatus]) {
    const route = ONBOARDING_ROUTES[currentStatus];

    console.log(`${LOG_PREFIX} Onboarding redirect`, {
      currentStatus,
      route,
    });

    return <Redirect href={route} />;
  }

  if (!currentIsTiffin && !currentIsRegular) {
    return (
      <ErrorScreen
        title="Account type unavailable"
        message="Your account type could not be verified. Please contact support."
      />
    );
  }

  // 5. Redirect accounts that only belong to the other tab group.
  if (
    currentIsTiffin &&
    !currentIsRegular &&
    currentExpectedType !== "tiffin"
  ) {
    return <Redirect href={ROUTES.tiffin} />;
  }

  if (
    currentIsRegular &&
    !currentIsTiffin &&
    currentExpectedType !== "regular"
  ) {
    console.warn(`${LOG_PREFIX} Redirecting to regular tabs`, {
      currentTypes,
      destination: ROUTES.regular,
    });

    return <Redirect href={ROUTES.regular} />;
  }

  // If an account has both role families, either matching layout is allowed.
  if (!currentRoleIsValid) {
    console.error(`${LOG_PREFIX} Role does not match this layout`, {
      expectedType: currentExpectedType,
      actualType: currentDeliveryType,
      actualTypes: currentTypes,
    });

    return (
      <ErrorScreen
        title="Account type does not match this section"
        message="This account does not have a role allowed to open this section."
      />
    );
  }

  // 6. Only dashboard status should reach the tabs.
  if (currentStatus && currentStatus !== "DASHBOARD") {
    return (
      <ErrorScreen
        title="Unexpected account status"
        message={`Current status: ${currentStatus}. Please refresh your account status.`}
        retryLabel="Refresh status"
        onRetry={() => {
          setResult({ state: "loading" });
          setRetryKey((value) => value + 1);
        }}
      />
    );
  }
  return children;
}
