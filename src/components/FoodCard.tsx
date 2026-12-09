import {
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import type { ImageSourcePropType } from "react-native";

type FoodCardProps = {
  name: string;
  price: number;
  image: ImageSourcePropType;
  onAdd: () => void;
};

export default function FoodCard({
  name,
  price,
  image,
  onAdd,
}: FoodCardProps) {
  return (
    <View
        className="mb-5 flex h-[20%] w-[48%] flex-col rounded-2xl border border-[#F1D3E0] bg-white p-4"
        style={{
            elevation: 2,
            shadowColor: "#663D50",
            shadowOffset: {
            width: 0,
            height: 2,
            },
            shadowOpacity: 0.10,
            shadowRadius: 4,
        }}>

      {/* Imagem do produto */}
      <Image
        source={image}
        style={{
          width: "100%",
          height: 140,
          resizeMode: "contain",
        }}
      />

      {/* Nome do produto */}
      <Text
        numberOfLines={2}
        style={{
          height: 52,
          textAlignVertical: "center",
        }}
        className="mt-3 text-lg font-bold text-[#663D50]"
      >
        {name}
      </Text>

      {/* Preço */}
      <Text className="mt-1 font-bold text-[#BD6689]">
        R$ {price.toFixed(2)}
      </Text>

      {/* Botão de adicionar */}
      <TouchableOpacity
        onPress={onAdd}
        activeOpacity={0.8}
        className="mt-auto rounded-xl bg-[#BD6689] py-3"
      >
        <Text className="text-center font-bold text-white">
          Adicionar
        </Text>
      </TouchableOpacity>

    </View>
  );
}