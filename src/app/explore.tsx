import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import FoodCard from "../components/FoodCard";
import { foods } from "../components/foods";
import { useCart } from "../components/cart-context";

// Normaliza o texto para facilitar pesquisas,
// ignorando maiúsculas, minúsculas e acentos.
function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function ExploreScreen() {
  const [searchText, setSearchText] = useState("");

  const {
    cart,
    cartCount,
    cartTotal,
    addToCart,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  // Filtra os produtos de acordo com a pesquisa.
  const filteredFoods = foods.filter((food) =>
    normalizeText(food.name).includes(
      normalizeText(searchText)
    )
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.title}>
          Explore nossos bolos!
        </Text>

        <Text style={styles.subtitle}>
          Encontre algo delicioso para hoje.
        </Text>
      </View>

      {/* Barra de pesquisa */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Pesquisar pelo nome do produto..."
          placeholderTextColor="#999999"
          style={styles.searchInput}
          returnKeyType="search"
        />

        {searchText.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchText("")}
          >
            <Text style={styles.clearSearch}>
              ✕
            </Text>
          </TouchableOpacity>
        )}
      </View>

       {/* Carrinho compartilhado */}
      <View style={styles.cartSection}>
        <View style={styles.cartHeader}>
          <Text style={styles.sectionTitle}>
            Meu carrinho
          </Text>

          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>
              {cartCount} {cartCount === 1 ? "item" : "itens"}
            </Text>
          </View>
        </View>

        {cart.length === 0 ? (
          <View style={styles.emptyCart}>
            <Text style={styles.emptyCartTitle}>
              Seu carrinho está vazio.
            </Text>

            <Text style={styles.emptyCartText}>
              Adicione algum bolo para começar seu pedido!
            </Text>
          </View>
        ) : (
          <>
            {cart.map((item) => (
              <View
                key={item.id}
                style={styles.cartItem}
              >
                {/* Imagem do produto */}
                <Image
                  source={item.image}
                  style={styles.cartImage}
                />

                {/* Informações do produto */}
                <View style={styles.cartItemInfo}>
                  <Text style={styles.itemName}>
                    {item.name}
                  </Text>

                  <Text style={styles.itemPrice}>
                    R$ {item.price
                      .toFixed(2)
                      .replace(".", ",")} cada
                  </Text>

                  <View style={styles.cartActions}>
                    <View style={styles.quantityControls}>
                      <TouchableOpacity
                        onPress={() =>
                          decreaseQuantity(item.id)
                        }
                        style={styles.quantityButton}
                      >
                        <Text style={styles.quantityButtonText}>
                          -
                        </Text>
                      </TouchableOpacity>

                      <Text style={styles.quantityText}>
                        {item.quantity}
                      </Text>

                      <TouchableOpacity
                        onPress={() => addToCart(item)}
                        style={styles.quantityButton}
                      >
                        <Text style={styles.quantityButtonText}>
                          +
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.itemSubtotal}>
                      R$ {(item.price * item.quantity)
                        .toFixed(2)
                        .replace(".", ",")}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() =>
                      removeFromCart(item.id)
                    }
                    style={styles.removeButton}
                  >
                    <Text style={styles.removeButtonText}>
                      Remover produto
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {/* Total da compra */}
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>
                Total da compra
              </Text>

              <Text style={styles.totalValue}>
                R$ {cartTotal.toFixed(2).replace(".", ",")}
              </Text>
            </View>

            {/* Esvaziar carrinho */}
            <TouchableOpacity
              onPress={clearCart}
              style={styles.clearCartButton}
            >
              <Text style={styles.clearCartButtonText}>
                Esvaziar carrinho
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Catálogo de produtos */}
      <View style={styles.catalogHeader}>
        <Text style={styles.sectionTitle}>
          Nossos produtos
        </Text>

        <Text style={styles.productCount}>
          {filteredFoods.length} produtos
        </Text>
      </View>

      <View style={styles.products}>
        {filteredFoods.length > 0 ? (
          filteredFoods.map((food) => (
            <FoodCard
              key={food.id}
              name={food.name}
              price={food.price}
              image={food.image}
              onAdd={() => addToCart(food)}
            />
          ))
        ) : (
          <View style={styles.emptySearch}>
            <Text style={styles.emptySearchTitle}>
              Nenhum produto encontrado
            </Text>

            <Text style={styles.emptySearchText}>
              Tente pesquisar por outro nome.
            </Text>

            <TouchableOpacity
              onPress={() => setSearchText("")}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>
                Limpar pesquisa
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF7F8",
    paddingHorizontal: 20,
  },

  contentContainer: {
    paddingBottom: 42,
  },

  header: {
    marginTop: 50,
    marginBottom: 22,
  },

  title: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#663D50",
  },

  subtitle: {
    fontSize: 15,
    color: "#777777",
    marginTop: 7,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7F8",
    borderWidth: 1,
    borderColor: "#F1D3E0",
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 25,
  },

  searchIcon: {
    fontSize: 27,
    color: "#BD6689",
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 14,
    color: "#663D50",
  },

  clearSearch: {
    fontSize: 18,
    color: "#BD6689",
    padding: 5,
  },

  catalogHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#663D50",
  },

  productCount: {
    fontSize: 13,
    color: "#888888",
  },

  products: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  emptySearch: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 35,
  },

  emptySearchTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#663D50",
  },

  emptySearchText: {
    fontSize: 14,
    color: "#777777",
    marginTop: 8,
  },

  clearButton: {
    backgroundColor: "#BD6689",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 15,
  },

  clearButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  cartSection: {
    marginTop: 10,
    marginBottom: 25,
  },

  cartHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  cartBadge: {
    backgroundColor: "#F8DCE8",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  cartBadgeText: {
    color: "#BD6689",
    fontWeight: "bold",
    fontSize: 12,
  },

  emptyCart: {
    backgroundColor: "#FFF7F8",
    padding: 20,
    borderRadius: 14,
    alignItems: "center",
  },

  emptyCartTitle: {
    fontWeight: "bold",
    color: "#663D50",
    fontSize: 16,
  },

  emptyCartText: {
    color: "#888888",
    textAlign: "center",
    marginTop: 7,
  },

  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7F8",
    borderWidth: 1,
    borderColor: "#F1D3E0",
    padding: 10,
    borderRadius: 14,
    marginBottom: 12,
  },

  cartImage: {
    width: 72,
    height: 72,
    resizeMode: "contain",
  },

  cartItemInfo: {
    flex: 1,
    marginLeft: 10,
  },

  itemName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#663D50",
  },

  itemPrice: {
    fontSize: 12,
    color: "#888888",
    marginTop: 4,
  },

  cartActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },

  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  quantityButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },

  quantityButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#BD6689",
  },

  quantityText: {
    fontWeight: "bold",
    color: "#663D50",
  },

  itemSubtotal: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#BD6689",
  },

  removeButton: {
    alignSelf: "flex-end",
    marginTop: 8,
  },

  removeButtonText: {
    color: "#C44D63",
    fontSize: 12,
    fontWeight: "bold",
  },

  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1D3E0",
    marginTop: 8,
    paddingTop: 18,
  },

  totalLabel: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#663D50",
  },

  totalValue: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#BD6689",
  },

  clearCartButton: {
    alignSelf: "flex-end",
    marginTop: 15,
    backgroundColor: "#FCE8EC",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 10,
  },

  clearCartButtonText: {
    color: "#C44D63",
    fontWeight: "bold",
  },
});