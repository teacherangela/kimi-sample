export interface MenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  countable: boolean;
  unitName?: string;
  grammarType: 'a' | 'an' | 'some' | 'number';
  vowelStart: boolean;
  isUncountable?: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface GrammarQuestion {
  item: CartItem;
  sentence: string;
  options: string[];
  correctAnswer: string;
  userAnswer: string | null;
  isCorrect: boolean | null;
}

export const categories = [
  { id: 'all', name: 'All' },
  { id: 'burgers', name: 'Burgers' },
  { id: 'sides', name: 'Sides' },
  { id: 'drinks', name: 'Drinks' },
  { id: 'desserts', name: 'Desserts' },
  { id: 'meals', name: 'Meals' },
];

export const menuItems: MenuItem[] = [
  {
    id: 'big-mac',
    name: 'Big Mac',
    price: 5.99,
    image: '/images/bigmac.jpg',
    category: 'burgers',
    countable: true,
    grammarType: 'a',
    vowelStart: false,
  },
  {
    id: 'cheeseburger',
    name: 'Cheeseburger',
    price: 2.49,
    image: '/images/cheeseburger.jpg',
    category: 'burgers',
    countable: true,
    grammarType: 'a',
    vowelStart: false,
  },
  {
    id: 'chicken-sandwich',
    name: 'Crispy Chicken',
    price: 4.99,
    image: '/images/chicken-sandwich.jpg',
    category: 'burgers',
    countable: true,
    grammarType: 'a',
    vowelStart: false,
  },
  {
    id: 'fries',
    name: 'French Fries',
    price: 2.99,
    image: '/images/fries.jpg',
    category: 'sides',
    countable: false,
    unitName: 'portion',
    grammarType: 'some',
    vowelStart: false,
    isUncountable: true,
  },
  {
    id: 'nuggets',
    name: 'Chicken Nuggets',
    price: 4.49,
    image: '/images/nuggets.jpg',
    category: 'sides',
    countable: true,
    unitName: 'piece',
    grammarType: 'number',
    vowelStart: false,
  },
  {
    id: 'coke',
    name: 'Coca-Cola',
    price: 1.99,
    image: '/images/coke.jpg',
    category: 'drinks',
    countable: false,
    unitName: 'cup',
    grammarType: 'some',
    vowelStart: false,
    isUncountable: true,
  },
  {
    id: 'orange-juice',
    name: 'Orange Juice',
    price: 2.49,
    image: '/images/orange-juice.jpg',
    category: 'drinks',
    countable: false,
    unitName: 'cup',
    grammarType: 'some',
    vowelStart: false,
    isUncountable: true,
  },
  {
    id: 'ice-cream',
    name: 'Ice Cream Cone',
    price: 1.49,
    image: '/images/ice-cream.jpg',
    category: 'desserts',
    countable: true,
    grammarType: 'an',
    vowelStart: true,
  },
  {
    id: 'apple-pie',
    name: 'Apple Pie',
    price: 1.29,
    image: '/images/apple-pie.jpg',
    category: 'desserts',
    countable: true,
    grammarType: 'an',
    vowelStart: true,
  },
  {
    id: 'mcflurry',
    name: 'McFlurry',
    price: 3.49,
    image: '/images/mcflurry.jpg',
    category: 'desserts',
    countable: true,
    grammarType: 'a',
    vowelStart: false,
  },
  {
    id: 'happy-meal',
    name: 'Happy Meal',
    price: 6.99,
    image: '/images/happy-meal.jpg',
    category: 'meals',
    countable: true,
    grammarType: 'a',
    vowelStart: false,
  },
];

export function generateGrammarQuestions(cartItems: CartItem[]): GrammarQuestion[] {
  return cartItems.map((item) => {
    let sentence: string;
    let correctAnswer: string;
    let options: string[];

    if (item.quantity > 1 && item.grammarType === 'number') {
      sentence = `I ordered ___ ${item.name.toLowerCase()}.`;
      correctAnswer = String(item.quantity);
      const wrongOptions = ['1', '2', '3'].filter((n) => n !== correctAnswer);
      options = [correctAnswer, ...wrongOptions.slice(0, 3)];
    } else if (item.quantity > 1) {
      sentence = `I ordered ___ ${item.name.toLowerCase()}.`;
      correctAnswer = String(item.quantity);
      options = [String(item.quantity), 'a', 'an', 'some'];
    } else if (item.grammarType === 'a') {
      sentence = `I ordered ___ ${item.name.toLowerCase()}.`;
      correctAnswer = 'a';
      options = ['a', 'an', 'some', 'the'];
    } else if (item.grammarType === 'an') {
      sentence = `I ordered ___ ${item.name.toLowerCase()}.`;
      correctAnswer = 'an';
      options = ['an', 'a', 'some', 'the'];
    } else if (item.grammarType === 'some') {
      sentence = `I ordered ___ ${item.name.toLowerCase()}.`;
      correctAnswer = 'some';
      options = ['some', 'a', 'an', 'the'];
    } else {
      sentence = `I ordered ___ ${item.name.toLowerCase()}.`;
      correctAnswer = 'a';
      options = ['a', 'an', 'some', 'the'];
    }

    return {
      item,
      sentence,
      options,
      correctAnswer,
      userAnswer: null,
      isCorrect: null,
    };
  });
}
