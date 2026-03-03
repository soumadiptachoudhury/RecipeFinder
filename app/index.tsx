import { white, orange, yellow, darkblue, lightblue, } from "@/components/colors";
import { search, getFoodByCategory } from "@/components/fetcher"

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, TextInput, View, Text, Image, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const categories = ['Vegetarian', 'Vegan', 'Breakfast', 'Dessert', 'Chicken', 'Seafood', 'Side', 'Starter']

type searchResult = {
  strMeal: string,
  idMeal: number,
  strMealThumb: string
}

export default function Index() {
  const router = useRouter()

  //useState section
  const [searchResults, setSearchResults] = useState<searchResult[]>([])
  const [searchFocused, setSearchFocus] = useState<boolean>(false)
  const [inputWidth, setInputWidth] = useState<number>()
  const [activeCategory, setActiveCategory] = useState<string>("Vegetarian")
  const [categoryResults, setCategoryResults] = useState<searchResult[]>()

  //useRef section
  const textInputRef = useRef<TextInput>(null)

  async function handleSearch(param: string) {
    if (!textInputRef.current?.isFocused()) {
      return
    }
    const results = await search(param);
    setSearchResults(results)
    console.log(searchResults)
  }

  function handleClick(id: string) {
    router.push({
      pathname: "/meal/[id]",
      params: { id }   
    });
  }

  async function handleCategorySelector(category: string) {
    setActiveCategory(category)
    setCategoryResults([])
    const meals = await getFoodByCategory(category)
    setCategoryResults(meals)
    console.log(categoryResults)
  }

  useEffect(() => {
    handleCategorySelector("Vegetarian")
  }, [])

  return (
    <SafeAreaView
      style={{
        backgroundColor: white,
        flex: 1,
        paddingHorizontal: 16
      }}
    >
      {/*  todo greeting section */}
      <View className="Greeting" style={styles.greetingContainer}>
        <Text style={styles.greeting}>  So what are we {'\n'}
          <View style={styles.cookingTodayContainer}>
            <Text style={styles.cookingToday}>Cooking Today ?</Text>
          </View>
        </Text>
      </View>

      {/* search bar  */}
      <View>
        <View
          style={styles.searchBarContainer}
          onLayout={(event) => {
            const { width } = event.nativeEvent.layout;
            setInputWidth(width); // * now includes padding
          }}
        >
          <View style={styles.searchBar}>
            <Ionicons name="search" size={24} color={yellow} />
            <TextInput
              ref={textInputRef}
              style={styles.textInput}
              placeholder="search recipes..."
              placeholderTextColor="grey"
              onBlur={() => {
                setSearchFocus(false);
                setSearchResults([]);
                textInputRef.current?.setNativeProps({ text: "" });
              }}
              onFocus={() => setSearchFocus(true)}
              onChangeText={handleSearch}
            />
          </View>
        </View>
        {searchFocused && searchResults.length > 0 && <View style={[styles.searchResult, { width: inputWidth }]}>
          {searchResults.map((element, index) => {
            return <Pressable onPress={()=>handleClick(element.idMeal.toString())}><View style={styles.searchResultItem} key={index}>
              <Image
                source={{ uri: `${element?.strMealThumb}/small` }}
                style={styles.searchResultItemImage}
              ></Image>
              <Text style={styles.searchResultItemText}>{element?.strMeal}</Text>
            </View>
            </Pressable>
          })}
        </View>}
      </View>

      {/* categories */}
      <View>
        {/* selecy categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="select-category" style={styles.categorySelectorContainer}>
          {categories.map((value, index) => {
            return (
              <Pressable key={index} style={[styles.categorySelector, (activeCategory === value && { backgroundColor: orange })]} onPress={() => handleCategorySelector(value)}>
                <Text style={[styles.categorySelectorText, (activeCategory === value && { color: white })]}>{value}</Text>
              </Pressable>
            )
          })}
        </ScrollView>

        {/* categories meal section*/}
        <ScrollView style={styles.resultContainerParent}>
          {categoryResults?.map((meal, index) => (
            <MealItem key={index} meal={meal} handleClick={handleClick}/>
          ))}
          <View style={{ height: 250, width: 'auto' }}></View>
        </ScrollView>
      </View>

    </SafeAreaView>
  );
}

const MealItem = ({ meal, handleClick }: { meal: searchResult, handleClick: (id: string)=> void }) => {
  const [loading, setLoading] = useState(true);

  return (
    <Pressable style={styles.resultContainer} onPress={()=>handleClick(meal.idMeal.toString())}>
      <View style={{ width: 128, height: 128 }}>
        {loading && (
          <ActivityIndicator
            size="large"
            color={orange}
            style={StyleSheet.absoluteFill}
          />
        )}
        <Image
          source={{ uri: `${meal.strMealThumb}/medium` }}
          style={styles.resultContainerImage}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
        />
      </View>
      <Text style={styles.resultContainerText}>{meal.strMeal}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({

  greetingContainer: {
    paddingTop: 16,
    paddingBottom: 24,
    paddingLeft: 16
  },

  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: darkblue
  },
  cookingTodayContainer: {
    backgroundColor: yellow,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  cookingToday: {
    fontWeight: 'bold',
    fontSize: 36,
    color: white
  },

  searchBarContainer: {

  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: orange,
    borderRadius: 56,
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 0,

    height: 56
  },

  textInput: {
    fontSize: 20,
    textAlignVertical: 'center',
    width: '100%',
    color: yellow
  },

  searchResult: {
    position: 'absolute',
    top: 60,
    left: 0,
    paddingLeft: 20,
    backgroundColor: yellow,
    borderRadius: 16,
    paddingTop: 16,
    paddingBottom: 16,
    paddingRight: 20,
    gap: 8,
    zIndex: 2
  },

  searchResultItem: {

    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 16,

    alignItems: 'center'
  },

  searchResultItemText: {
    color: white,
    fontSize: 20,
    fontWeight: 'bold'
  },

  searchResultItemImage: {
    width: 32,
    height: 32,
    borderRadius: 8
  },

  categorySelectorContainer: {
    marginTop: 16,
    marginBottom: 8
  },

  categorySelector: {
    height: 32,

    borderRadius: 32,
    paddingVertical: 4,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginRight: 4,
    marginBottom: 16,
    backgroundColor: yellow
  },

  categorySelectorText: {
    color: white,
    fontWeight: 'bold'
  },

  resultContainerParent: {
  },

  resultContainer: {
    flexDirection: 'row',
    marginVertical: 16
  },

  resultContainerImage: {
    width: 128,
    height: 128,
    borderRadius: 24
  },

  resultContainerText: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: darkblue,
    marginTop: 8,
    paddingHorizontal: 16
  }

})
