const orders = [];

export function checkout(request) {
    charge(request.card);
    orders.push({ id: String(request.amount), amount: request.amount });
    charge(request.card);
    return orders[0];
}

function charge(_card) {
    return true;
}
