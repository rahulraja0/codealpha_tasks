const date = (dateString) => {
    return new Date(dateString).toISOString().split('T')[0];
}
export { date };