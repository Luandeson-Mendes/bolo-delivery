import type { ImageSourcePropType } from "react-native";
export type Food = {
    id: string;
    name: string;
    price: number;
    image: ImageSourcePropType;
};

export const foods: Food[] = [
    {
        id: "1",
        name: "Bolo de Chocolate",
        price: 22.90,
        image: require("../../assets/images/products/01-bolo-de-chocolate.png"),
    },

    {
        id: "2",
        name: "Bolo de Morango",
        price: 24.00,
        image: require("../../assets/images/products/02-bolo-de-morango.png"),
    },

    {
        id: "3",
        name: "Bolo de Milho",
        price: 18.99,
        image: require("../../assets/images/products/03-bolo-de-milho.png"),
    },

    {
        id: "4",
        name: "Bolo Ninho",
        price: 20.00,
        image: require("../../assets/images/products/04-bolo-ninho.png"),
    },

    {
        id: "5",
        name: "Bolo de Brigadeiro",
        price: 23.90,
        image: require("../../assets/images/products/05-bolo-de-brigadeiro.png"),
    },

    {
        id: "6",
        name: "Bolo de Maracujá",
        price: 19.89,
        image: require("../../assets/images/products/06-bolo-de-maracuja.png"),
    },

    {
        id: "7",
        name: "Bolo de Cenoura",
        price: 16.00,
        image: require("../../assets/images/products/07-bolo-de-cenoura.png"),
    },

    {
        id: "8",
        name: "Bolo de Cenoura Com Chocolate",
        price: 18.99,
        image: require("../../assets/images/products/08-bolo-de-cenoura-com-chocolate.png"),
    },
]