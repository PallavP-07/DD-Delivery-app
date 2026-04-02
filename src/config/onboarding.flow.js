import CateringBusinessInfoForm from "@/components/OnboardingForms/CateringServices/BusinessInfoForm";
import BanknPayForm from "@/components/OnboardingForms/Restaurants/BanknPayForm";
import BranchInfoForm from "@/components/OnboardingForms/Restaurants/BranchInfoForm";
import BrandingForm from "@/components/OnboardingForms/Restaurants/BrandingForm";
import BusinessInfoForm from "@/components/OnboardingForms/Restaurants/BusinessInfoForm";
import LegalDocForm from "@/components/OnboardingForms/Restaurants/LegalDocForm";
import MenuSetupForm from "@/components/OnboardingForms/Restaurants/MenuSetupForm";
import SetupMpinForm from "@/components/OnboardingForms/Restaurants/SetupMpinForm";
import type { ComponentType } from "react";

type Step = {
  id: string;
  header?: string;
  shortDisc?: string;
  title: string;
  points?: number;
  Form: ComponentType<{ onSuccess: () => void }>;
  lockUntilPrevComplete?: boolean;
};

type OnboardingFlowConfig = {
  name: string;
  singleStep?: boolean;
  steps: Step[];
};

export const ONBOARDING_FLOW: Record<number, OnboardingFlowConfig> = {
  1: {
    name: "Restaurant",
    steps: [
      {
        id: "business",
        header: "step 1",
        title: "Business Information",
        shortDisc:"Location/ Owners details/ closing & oping hrs.",
        points: 20,
        Form: BusinessInfoForm,
        lockUntilPrevComplete: false,
      },
      {
        id: "branches",
        header: "step 2",
        title: "Branch Management",
        shortDisc: "Add your restaurant branches Details",
        points: 10,
        Form: BranchInfoForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "menus",
        header: "step 3",
        title: "Menu Setup",
        shortDisc: "Add your restaurant menu details",
        points: 10,
        Form: MenuSetupForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "legal",
        header: "step 4",
        title: "Legal Documentation",
        shortDisc:"Food Safety License (FSSAI)/ Pan & GSTIN details/Trade License/ Owner ID Proof",
        points: 5,
        Form: LegalDocForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "payment",
        header: "step 5",
        title: "Bank & Payment Setup",
        shortDisc: "Add your payment details",
        points: 5,
        Form: BanknPayForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "branding",
        header: "step 6",
        title: "Branding Setup",
        shortDisc: "Add your branding details",
        Form: BrandingForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "mpin",
        header: "step 7",
        title: "M-PIN Setup",
        shortDisc: "Add your M-PIN details",
        Form: SetupMpinForm,
        lockUntilPrevComplete: true,
      },
    ],
  },
  2: {
    name: "Tiffin Services",
    steps: [
      {
        id: "business",
        header: "step 1",
        title: "Business Information",
        shortDisc:
          "Food Safety License (FSSAI)/ Pan & GSTIN details/Trade License/ Owner ID Proof",
        points: 20,
        Form: BusinessInfoForm,
        lockUntilPrevComplete: false,
      },
      {
        id: "branches",
        header: "step 2",
        title: "Branch Information",
        shortDisc: "Add your restaurant branches Details",
        points: 10,
        Form: BranchInfoForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "menus",
        header: "step 3",
        title: "Menu Setup",
        shortDisc: "Add your restaurant menu details",
        points: 10,
        Form: MenuSetupForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "legal",
        header: "step 4",
        title: "Legal Documentation",
        shortDisc: "Location/ Owners details/ closing & oping hrs.",
        points: 5,
        Form: LegalDocForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "payment",
        header: "step 5",
        title: "Bank & Payment Setup",
        shortDisc: "Add your payment details",
        points: 5,
        Form: BanknPayForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "branding",
        header: "step 6",
        title: "Branding Setup",
        shortDisc: "Add your branding details",
      
        Form: BrandingForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "mpin",
        header: "step 7",
        title: "M-PIN Setup",
        shortDisc: "Add your M-PIN details",
   
        Form: SetupMpinForm,
        lockUntilPrevComplete: true,
      },
    ],
  },
  3: {
    name: "Catering Services",
    steps: [
      {
        id: "business",
        header: "step 1",
        title: "Business Information",
        shortDisc:
          "Food Safety License (FSSAI)/ Pan & GSTIN details/Trade License/ Owner ID Proof",
        points: 20,
        Form: CateringBusinessInfoForm,
        lockUntilPrevComplete: false,
      },
      {
        id: "branches",
        header: "step 2",
        title: "Branch Information",
        shortDisc: "Add your restaurant branches Details",
        points: 10,
        Form: BranchInfoForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "menus",
        header: "step 3",
        title: "Menu Setup",
        shortDisc: "Add your restaurant menu details",
        points: 10,
        Form: MenuSetupForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "legal",
        header: "step 4",
        title: "Legal Documentation",
        shortDisc: "Location/ Owners details/ closing & oping hrs.",
        points: 5,
        Form: LegalDocForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "payment",
        header: "step 5",
        title: "Bank & Payment Setup",
        shortDisc: "Add your payment details",
        points: 5,
        Form: BanknPayForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "branding",
        header: "step 6",
        title: "Branding Setup",
        shortDisc: "Add your branding details",
   
        Form: BrandingForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "mpin",
        header: "step 7",
        title: "M-PIN Setup",
        shortDisc: "Add your M-PIN details",
   
        Form: SetupMpinForm,
        lockUntilPrevComplete: true,
      },
    ],
  },

  4: {
    name: "Home Chef",
    steps: [
      {
        id: "business",
        header: "step 1",
        title: "Business Information",
        shortDisc:
          "Food Safety License (FSSAI)/ Pan & GSTIN details/Trade License/ Owner ID Proof",
        points: 20,
        Form: BusinessInfoForm,
        lockUntilPrevComplete: false,
      },
      {
        id: "branches",
        header: "step 2",
        title: "Branch Information",
        shortDisc: "Add your restaurant branches Details",
        points: 20,
        Form: BranchInfoForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "menus",
        header: "step 3",
        title: "Menu Setup",
        shortDisc: "Add your restaurant menu details",
        points: 10,
        Form: MenuSetupForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "legal",
        header: "step 4",
        title: "Legal Documentation",
        shortDisc: "Location/ Owners details/ closing & oping hrs.",
        points: 5,
        Form: LegalDocForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "payment",
        header: "step 5",
        title: "Bank & Payment Setup",
        shortDisc: "Add your payment details",
        points: 5,
        Form: BanknPayForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "branding",
        header: "step 6",
        title: "Branding Setup",
        shortDisc: "Add your branding details",
     
        Form: BrandingForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "mpin",
        header: "step 7",
        title: "M-PIN Setup",
        shortDisc: "Add your M-PIN details",
     
        Form: SetupMpinForm,
        lockUntilPrevComplete: true,
      },
    ],
  },
};
