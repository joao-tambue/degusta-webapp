export function getAnaliticsColor (title: string) {
        if (title === 'Clientes') {
            return '#E53935';
        } else if (title === 'Total Sales') {
            return '#FF8901';
        } else if (title === 'Total de Pedidos') {
            return '#FF8901';
        } else {
            return '#43A047';
        }
    }