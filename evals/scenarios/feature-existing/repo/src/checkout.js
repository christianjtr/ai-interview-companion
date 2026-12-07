const orders = [];

export function checkout(request) {
    orders.push({ id: orders.length + 1, amount: request.amount });
    return orders[orders.length - 1];
}
