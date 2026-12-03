import { useState } from "react";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import FoodCard from "../components/FoodCard";
import { foods } from "../components/foods";
type Food = (typeof foods) [number];
type CartItem = Food & {
  quantity: number;
};
export default function HomeScreen() {
  const [cart, setCart] = useState<CartItem[]>([]);
  function addToCart(food: Food) {
    setCart((current) => {
      const existingItem = current.find(
        (item) => item.id === food.id
      );
      if (existingItem) {
        return current.map((item) =>
          item.id === food.id ? {... item, quantity: item.quantity +1} : item
        );
      }

      return [...current, {...food, quantity: 1 }];
    });
  }
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity, 0
  );
  const router = useRouter();
  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >

        <View style={styles.header}>
        <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.navigate("/login")}
            activeOpacity={0.8}>

           <Text style={styles.loginButtonText}>
              Entrar
            </Text>
        </TouchableOpacity>

        <Text className = "mt-2 text-base font-bold text-orange-500">
          Itens no carrinho: {cartCount}
        </Text>

        <Text style={styles.title}>
          O que deseja comer hoje?
        </Text>
      </View>

      <View style={styles.banner}>
        <Text style={styles.offer}>
          OFERTA ESPECIAL
        </Text>

        <Text style={styles.bannerTitle}>
          Hambúrguer + Bebida
        </Text>

        <Text style={styles.bannerText}>
          Uma combinação perfeita para seu pedido.
        </Text>

        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>
            Peça agora
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>
        Categorias
      </Text>

      <View style={styles.categories}>

        <TouchableOpacity style={styles.category}>
          <Text style={styles.emoji}>🍔</Text>
          <Text>Bolo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.category}>
          <Text style={styles.emoji}>🍕</Text>
          <Text>Bolo de Pote</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.category}>
          <Text style={styles.emoji}>🥤</Text>
          <Text>Bebidas</Text>
        </TouchableOpacity>

      </View>

      <Text style={styles.sectionTitle}>Produtos Disponíveis</Text>

      <View style={styles.products}>
        {foods.map((food) => (
          <FoodCard
            key = {food.id}
            name = {food.name}
            price = {food.price}
            image = {food.image}
            onAdd = {() => addToCart(food)}
          />
        ))}
      </View>

      <View className="mt-8">
        <Text className = "mb-4 text-2xl font-bold">
          Carrinho
        </Text>
        {cart.length === 0 ? (
          <Text className="text-gray-500">
            Seu carrinho está vazio.
          </Text>
        ) : (
          <>
            {cart.map((item) => (
              <View
                key={item.id}
                className="mb-3 flex-row items-center justify-between rounded-xl bg-gray-100 p-4">
                <View className="flex-1">
                  <Text className="font-bold">
                    {item.name}
                  </Text>
                  <Text className="text-gray-500">
                    Quantidade: {item.quantity}
                  </Text>
                </View>
                <Text className="font-bold text-orange-500">
                  R$ {(item.price * item.quantity)
                      .toFixed(2)
                      .replace(".", ",")}
                </Text>
              </View>
            ))}

            <Text className="mt-3 text-right text-xl font-bold">
              Total: R$ {cart.reduce(
                (total, item) =>
                  total + item.price * item.quantity, 0
              ).toFixed(2).replace(".", ",")}
            </Text>
          </>
        )}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  contentContainer: {
    paddingBottom: 65,
  },

  products: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingBottom: 30,
  },

  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
  },

  header: {
    marginTop: 50,
    marginBottom: 25,
  },

  greeting: {
    fontSize: 16,
    color: "#666666",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 5,
  },

  banner: {
    backgroundColor: "#FE8C00",
    borderRadius: 20,
    padding: 25,
  },

  offer: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "bold",
  },

  bannerTitle: {
    color: "#ffffff",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 8,
  },

  bannerText: {
    color: "#ffffff",
    fontSize: 15,
    marginTop: 8,
  },

  button: {
    backgroundColor: "#ffffff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 20,
    alignSelf: "flex-start",
  },

  buttonText: {
    color: "#FE8C00",
    fontWeight: "bold",
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 30,
    marginBottom: 15,
  },

  categories: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  category: {
    width: "30%",
    backgroundColor: "#FFF3E6",
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: "center",
  },

  emoji: {
    fontSize: 30,
    marginBottom: 5,
  },

  loginButton: {
    backgroundColor: "#FFF3E6",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 14,
  },

  loginButtonText: {
    color: "#FE8C00",
    fontSize: 15,
    fontWeight: "bold",
  },

});