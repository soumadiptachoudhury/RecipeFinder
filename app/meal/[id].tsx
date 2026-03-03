// app/meal/[id].tsx
import { useState, useEffect } from "react";
import { View, Text, Image, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { white, orange, yellow, darkblue } from "@/components/colors";
import { SafeAreaView } from "react-native-safe-area-context";

type MealDetail = {
    idMeal: string;
    strMeal: string;
    strCategory: string;
    strArea: string;
    strInstructions: string;
    strMealThumb: string;
    strTags: string | null;
    strYoutube: string | null;
    [key: string]: any; // for ingredients and measures
};

export default function MealPage() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [meal, setMeal] = useState<MealDetail | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        async function fetchMeal() {
            try {
                setLoading(true);
                const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
                const data = await res.json();
                if (data.meals && data.meals.length > 0) {
                    setMeal(data.meals[0]);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        fetchMeal();
    }, [id]);

    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={orange} />
            </View>
        );
    }

    if (!meal) {
        return (
            <View style={styles.loaderContainer}>
                <Text style={{ color: darkblue, fontSize: 18 }}>Meal not found!</Text>
            </View>
        );
    }

    // Extract ingredients
    const ingredients: string[] = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim() !== "") {
            ingredients.push(`${measure ? measure + " " : ""}${ingredient}`);
        }
    }

    return (
        <SafeAreaView style={{flex:1, backgroundColor: white}}>
            <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
                <Image source={{ uri: meal.strMealThumb }} style={styles.image} />
                <Text style={styles.title}>{meal.strMeal}</Text>
                <Text style={styles.category}>{meal.strCategory} • {meal.strArea}</Text>

                {meal.strTags && (
                    <View style={styles.tagsContainer}>
                        {meal.strTags.split(",").map((tag) => (
                            <View key={tag} style={styles.tag}>
                                <Text style={styles.tagText}>{tag}</Text>
                            </View>
                        ))}
                    </View>
                )}

                <Text style={styles.sectionTitle}>Ingredients</Text>
                {ingredients.map((item, index) => (
                    <Text key={index} style={styles.ingredient}>{`\u2022 ${item}`}</Text>
                ))}

                <Text style={styles.sectionTitle}>Instructions</Text>
                <Text style={styles.instructions}>{meal.strInstructions}</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: white,
        paddingHorizontal: 16,
        paddingTop: 16
    },
    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: white
    },
    image: {
        width: "100%",
        height: 240,
        borderRadius: 24,
        marginBottom: 16
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: darkblue,
        marginBottom: 4
    },
    category: {
        fontSize: 16,
        color: orange,
        marginBottom: 12
    },
    tagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginBottom: 16,
        gap: 8
    },
    tag: {
        backgroundColor: yellow,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 16
    },
    tagText: {
        color: white,
        fontWeight: "bold"
    },
    sectionTitle: {
        fontSize: 28,
        fontWeight: "bold",
        color: orange,
        marginVertical: 8,
    },
    ingredient: {
        fontSize: 20,
        color: darkblue,
        marginBottom: 2,
        paddingLeft: 16
    },
    instructions: {
        fontSize: 20,
        color: darkblue,
        lineHeight: 24,
        marginBottom: 16,
        paddingLeft: 16,
        paddingRight: 16
    }
});