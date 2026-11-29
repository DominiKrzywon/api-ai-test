export interface CartResponse {
  username: string;
  items: CartItemResponse[];
  totalPrice: number;
  totalItems: number;
}

export interface CartItemResponse {
  productId: number;
  quantity: number;
}
