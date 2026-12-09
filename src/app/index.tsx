import { useRouter } from "expo-router";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useCart } from "../components/cart-context";
import { useAuth } from "@/contexts/auth-context";
import { foods } from "../components/foods";

export default function HomeScreen() {
  const router = useRouter();

  const {
    cart,
    cartCount,
    cartTotal,
    addToCart,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { user, profilePhotoUrl } = useAuth();

  // Nome e inicial do usuário.
  const firstName = user?.name?.trim().split(/\s+/)[0] || "visitante";

  const initial = (
    user?.name?.trim() || user?.email || "U"
  ).charAt(0).toUpperCase();

  // Exibe apenas quatro produtos na Home.
  const featuredFoods = foods.slice(0, 4);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Cabeçalho personalizado */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.brand}>
            BOLO DELIVERY
          </Text>

          <Text style={styles.greeting}>
            Olá, {firstName}!
          </Text>

          <Text style={styles.headerSubtitle}>
            Um pedacinho de felicidade em cada fatia.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => router.navigate("/login")}
          activeOpacity={0.8}
        >
          {user && profilePhotoUrl ? (
            <Image
              source={{ uri: profilePhotoUrl }}
              style={styles.profileImage}
            />
          ) : user ? (
            <View style={styles.profileFallback}>
              <Text style={styles.profileInitial}>
                {initial}
              </Text>
            </View>
          ) : (
            <Text style={styles.profileEmoji}>
              👤
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Banner principal */}
      <View style={styles.banner}>
        <View style={styles.bannerContent}>
          <Text style={styles.bannerOffer}>
            FEITO COM CARINHO PARA VOCÊ
          </Text>

          <Text style={styles.bannerTitle}>
            Seu próximo bolo favorito está aqui!
          </Text>

          <Text style={styles.bannerDescription}>
            Descubra sabores especiais e escolha seu próximo momento doce.
          </Text>

          <TouchableOpacity
            style={styles.bannerButton}
            onPress={() => router.navigate("/explore")}
            activeOpacity={0.8}
          >
            <Text style={styles.bannerButtonText}>
              Explorar cardápio
            </Text>
          </TouchableOpacity>
        </View>

        <Image
          source={foods[0].image}
          style={styles.bannerImage}
        />
      </View>

      {/* Produtos em destaque */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Conheça nossos bolos
        </Text>

        <TouchableOpacity
          onPress={() => router.navigate("/explore")}
        >
          <Text style={styles.seeAll}>
            Ver todos →
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.products}>
        {featuredFoods.map((food) => (
          <View
            key={food.id}
            style={styles.productCard}
          >
            <Image
              source={food.image}
              style={styles.productImage}
            />

            <Text
              numberOfLines={2}
              style={styles.productName}
            >
              {food.name}
            </Text>

            <Text style={styles.productPrice}>
              R$ {food.price.toFixed(2).replace(".", ",")}
            </Text>

            <TouchableOpacity
              style={styles.addButton}
              onPress={() => addToCart(food)}
              activeOpacity={0.8}
            >
              <Text style={styles.addButtonText}>
                + Adicionar
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Carrinho */}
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
            <Text style={styles.emptyCartEmoji}>
              🛍️
            </Text>

            <Text style={styles.emptyCartTitle}>
              Seu carrinho está vazio.
            </Text>

            <Text style={styles.emptyCartText}>
              Escolha um bolo delicioso para começar seu pedido!
            </Text>

            <TouchableOpacity
              style={styles.exploreButton}
              onPress={() => router.navigate("/explore")}
            >
              <Text style={styles.exploreButtonText}>
                Explorar produtos
              </Text>
            </TouchableOpacity>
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
                    R$ {item.price.toFixed(2).replace(".", ",")} cada
                  </Text>

                  <View style={styles.cartActions}>
                    <View style={styles.quantityControls}>
                      <TouchableOpacity
                        onPress={() => decreaseQuantity(item.id)}
                        style={styles.quantityButton}
                      >
                        <Text style={styles.quantityButtonText}>
                          −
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
                    onPress={() => removeFromCart(item.id)}
                    style={styles.removeButton}
                  >
                    <Text style={styles.removeButtonText}>
                      Remover produto
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {/* Total */}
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
    paddingTop: 45,
    paddingBottom: 100,
  },

  // Cabeçalho

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  headerText: {
    flex: 1,
    paddingRight: 12,
  },

  brand: {
    color: "#BD6689",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
    marginBottom: 5,
  },

  greeting: {
    color: "#663D50",
    fontSize: 25,
    fontWeight: "bold",
  },

  headerSubtitle: {
    color: "#806D65",
    fontSize: 12,
    marginTop: 5,
  },

  profileButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#F8DCE8",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#EBA9C4",
  },

  profileImage: {
    width: "100%",
    height: "100%",
  },

  profileFallback: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  profileInitial: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#BD6689",
  },

  profileEmoji: {
    fontSize: 24,
  },

  // Banner

  banner: {
    backgroundColor: "#F8DCE8",
    borderRadius: 22,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 28,
  },

  bannerContent: {
    flex: 1,
  },

  bannerOffer: {
    color: "#BD6689",
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 1,
  },

  bannerTitle: {
    color: "#663D50",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 9,
  },

  bannerDescription: {
    color: "#806D65",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },

  bannerButton: {
    backgroundColor: "#BD6689",
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 15,
  },

  bannerButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },

  bannerImage: {
    width: 100,
    height: 120,
    resizeMode: "contain",
    marginLeft: 5,
  },

  // Produtos em destaque

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    marginTop: 5,
  },

  sectionTitle: {
    color: "#663D50",
    fontSize: 20,
    fontWeight: "bold",
  },

  seeAll: {
    color: "#BD6689",
    fontWeight: "bold",
    fontSize: 12,
  },

  products: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  productCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 11,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#F1D3E0",
    elevation: 2,
  },

  productImage: {
    width: "100%",
    height: 120,
    resizeMode: "contain",
  },

  productName: {
    color: "#663D50",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 8,
    minHeight: 38,
  },

  productPrice: {
    color: "#BD6689",
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 5,
  },

  addButton: {
    backgroundColor: "#BD6689",
    borderRadius: 9,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 10,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
  },

  // Carrinho

  cartSection: {
    marginTop: 20,
  },

  cartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  cartBadge: {
    backgroundColor: "#F8DCE8",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  cartBadgeText: {
    color: "#BD6689",
    fontSize: 12,
    fontWeight: "bold",
  },

  emptyCart: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 23,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F1D3E0",
  },

  emptyCartEmoji: {
    fontSize: 35,
    marginBottom: 10,
  },

  emptyCartTitle: {
    color: "#663D50",
    fontSize: 16,
    fontWeight: "bold",
  },

  emptyCartText: {
    color: "#806D65",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 8,
  },

  exploreButton: {
    backgroundColor: "#BD6689",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 16,
  },

  exploreButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },

  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F1D3E0",
    borderRadius: 15,
    padding: 11,
    marginBottom: 12,
  },

  cartImage: {
    width: 76,
    height: 76,
    resizeMode: "contain",
  },

  cartItemInfo: {
    flex: 1,
    marginLeft: 11,
  },

  itemName: {
    color: "#663D50",
    fontSize: 14,
    fontWeight: "bold",
  },

  itemPrice: {
    color: "#888888",
    fontSize: 11,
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
    backgroundColor: "#F8DCE8",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  quantityButtonText: {
    color: "#BD6689",
    fontSize: 18,
    fontWeight: "bold",
  },

  quantityText: {
    color: "#663D50",
    fontWeight: "bold",
  },

  itemSubtotal: {
    color: "#BD6689",
    fontSize: 13,
    fontWeight: "bold",
  },

  removeButton: {
    alignSelf: "flex-end",
    marginTop: 9,
  },

  removeButtonText: {
    color: "#C44D63",
    fontSize: 11,
    fontWeight: "bold",
  },

  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1D3E0",
    marginTop: 10,
    paddingTop: 18,
  },

  totalLabel: {
    color: "#663D50",
    fontSize: 16,
    fontWeight: "bold",
  },

  totalValue: {
    color: "#BD6689",
    fontSize: 21,
    fontWeight: "bold",
  },

  clearCartButton: {
    alignSelf: "flex-end",
    marginTop: 16,
    backgroundColor: "#FCE8EC",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 10,
  },

  clearCartButtonText: {
    color: "#C44D63",
    fontSize: 12,
    fontWeight: "bold",
  },
});