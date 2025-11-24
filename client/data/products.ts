export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  description: string;
  featured?: boolean;
  images?: string[];
  variants?: {
    color?: string[];
    size?: string[];
  };
  features?: string[];
  reviews?: {
    user: string;
    rating: number;
    comment: string;
    date: string;
  }[];
}

export const products: Product[] = [
  {
    id: 1,
    name: "Cotton Graphic T-Shirt",
    price: 29.99,
    image: "/assets/product-1.jpg",
    category: "Apparel",
    rating: 5,
    description: "Comfortable cotton t-shirt with modern graphic design",
    featured: true
  },
  {
    id: 2,
    name: "Denim Jacket",
    price: 89.99,
    image: "/assets/product-2.jpg",
    category: "Apparel",
    rating: 4,
    description: "Classic denim jacket for casual style"
  },
  {
    id: 3,
    name: "Leather Sneakers",
    price: 119.99,
    image: "/assets/product-3.jpg",
    category: "Footwear",
    rating: 5,
    description: "Premium leather sneakers with cushioned sole",
    featured: true
  },
  {
    id: 4,
    name: "Hardcover Notebook Set",
    price: 24.99,
    image: "/assets/product-4.jpg",
    category: "Stationery",
    rating: 4,
    description: "Set of 3 premium hardcover notebooks"
  },
  {
    id: 5,
    name: "Designer Sunglasses",
    price: 149.99,
    image: "/assets/product-5.jpg",
    category: "Accessories",
    rating: 4,
    description: "UV protection sunglasses with polarized lenses",
    featured: true
  },
  {
    id: 6,
    name: "Gel Pen Set",
    price: 15.99,
    image: "/assets/product-6.jpg",
    category: "Stationery",
    rating: 4,
    description: "Smooth writing gel pens in assorted colors"
  },
  {
    id: 7,
    name: "Canvas Tote Bag",
    price: 34.99,
    image: "/assets/product-7.jpg",
    category: "Accessories",
    rating: 5,
    description: "Eco-friendly canvas tote with leather handles",
    featured: true
  },
  {
    id: 8,
    name: "Slim Fit Chinos",
    price: 69.99,
    image: "/assets/product-8.jpg",
    category: "Apparel",
    rating: 5,
    description: "Comfortable slim fit chinos for everyday wear",
    featured: true
  },
  {
    id: 9,
    name: "Desk Organizer Set",
    price: 39.99,
    image: "/assets/product-9.jpg",
    category: "Stationery",
    rating: 4,
    description: "Bamboo desk organizer with multiple compartments"
  },
  {
    id: 10,
    name: "Wool Scarf",
    price: 45.99,
    image: "/assets/product-10.jpg",
    category: "Accessories",
    rating: 5,
    description: "Soft merino wool scarf in neutral tones",
    featured: true
  },
  {
    id: 11,
    name: "Hoodie Sweatshirt",
    price: 59.99,
    image: "/assets/product-11.jpg",
    category: "Apparel",
    rating: 5,
    description: "Cozy fleece-lined hoodie with kangaroo pocket"
  },
  {
    id: 12,
    name: "Leather Journal",
    price: 49.99,
    image: "/assets/product-12.jpg",
    category: "Stationery",
    rating: 5,
    description: "Handcrafted leather-bound journal with premium paper",
    featured: true
  }
];
