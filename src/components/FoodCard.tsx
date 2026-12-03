import {
    Image,
    ImageSourcePropType,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type FoodCardProps = {
    name: string;
    price: number;
    image: ImageSourcePropType;
    onAdd: () => void;
};

export default function FoodCard ({
    name,
    price,
    image,
    onAdd,
}:FoodCardProps){
    return(
    <View className="mb-5 w-[48%] h-[330px] flex flex-col rounded-2xl bg-orange-50 p-4">
        <Image
            source = {image}
            style = {{ 
                width: "100%", 
                height: 140, 
                resizeMode: "contain", 
            }}
        />

        <Text
            numberOfLines={2}
            style={{ height: 52, textAlignVertical: "center" }} 
            className="mt-3 text-lg font-bold">
            {name}
        </Text>

        <Text className="mt-1 font-bold text-orange-500">
            R$ {price.toFixed(2)}
        </Text>

    <TouchableOpacity 
    onPress={onAdd}
    className="mt-auto rounded-xl bg-orange-500 py-3">
        <Text className="text-center font-bold text-white">
            Adicionar
        </Text>
    </TouchableOpacity>
    </View>
    );
}