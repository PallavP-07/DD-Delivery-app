import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchOrdersAPI, updateOrderStatusAPI } from "../services/orders.service";

export const useOrders = () => {
  const queryClient = useQueryClient();

  const orders = useQuery(["orders"], fetchOrdersAPI);

  const updateOrder = useMutation(
    ({ id, status }) => updateOrderStatusAPI(id, status),
    {
      onSuccess: () => queryClient.invalidateQueries(["orders"]),
    }
  );

  return { ...orders, updateOrder };
};
