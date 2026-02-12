const { faker } = require("@faker-js/faker");
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const ProductCategory = require("./models/ProductCategory");
const Brand = require("./models/Brand");
const Blog = require("./models/Blog");
const BlogCategory = require("./models/BlogCategory");
const User = require("./models/User");

// Kết nối MongoDB với xử lý lỗi
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
}

// Danh sách dữ liệu mẫu
const productCategories = [
  "Smartphones",
  "Laptops",
  "Tablets",
  "Headphones",
  "Smartwatches",
  "Cameras",
  "Gaming Consoles",
  "TVs",
  "Speakers",
  "Accessories",
];

const blogCategories = [
  "Tech News",
  "Product Reviews",
  "Buying Guides",
  "How-Tos",
  "Industry Trends",
];

const brands = [
  "Apple",
  "Samsung",
  "Sony",
  "LG",
  "Xiaomi",
  "Huawei",
  "OnePlus",
  "Dell",
  "HP",
  "Lenovo",
  "Asus",
  "Bose",
  "JBL",
  "Microsoft",
  "Google",
];

// Tạo danh mục sản phẩm
async function generateProductCategories() {
  try {
    const promises = productCategories.map((title) =>
      ProductCategory.findOneAndUpdate(
        { title },
        { title },
        { upsert: true, new: true }
      )
    );
    await Promise.all(promises);
    console.log("Product categories generated");
  } catch (error) {
    console.error("Error generating product categories:", error);
  }
}

// Tạo danh mục blog
async function generateBlogCategories() {
  try {
    const promises = blogCategories.map((title) =>
      BlogCategory.findOneAndUpdate(
        { title },
        { title },
        { upsert: true, new: true }
      )
    );
    await Promise.all(promises);
    console.log("Blog categories generated");
  } catch (error) {
    console.error("Error generating blog categories:", error);
  }
}

// Tạo thương hiệu
async function generateBrands() {
  try {
    const promises = brands.map((brand) =>
      Brand.findOneAndUpdate({ brand }, { brand }, { upsert: true, new: true })
    );
    await Promise.all(promises);
    console.log("Brands generated");
  } catch (error) {
    console.error("Error generating brands:", error);
  }
}

// Tạo người dùng
async function generateUsers(count = 15) {
  try {
    const users = Array.from({ length: count }, () => ({
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      email: faker.internet.email(),
      mobile: faker.phone.number(),
      password: "Password123!",
      address: faker.location.streetAddress(),
      role: faker.helpers.arrayElement(["user", "admin"]),
    }));

    await User.insertMany(users);
    console.log(`${count} users generated`);
  } catch (error) {
    console.error("Error generating users:", error);
  }
}

// Tạo sản phẩm
async function generateProducts(count = 100) {
  try {
    const categories = await ProductCategory.find().lean();
    const brandDocs = await Brand.find().lean();

    const products = Array.from({ length: count }, () => {
      const category = faker.helpers.arrayElement(categories);
      const brand = faker.helpers.arrayElement(brandDocs);
      const title = generateProductTitle(category.title, brand.brand);

      return {
        title,
        slug: generateSlug(title),
        description: generateProductDescription(category.title, brand.brand),
        brand: brand.brand,
        price: faker.number.int({ min: 50, max: 3000 }),
        category: category.title,
        quantity: faker.number.int({ min: 0, max: 1000 }),
        color: faker.color.human(),
        images: Array.from({ length: 3 }, () =>
          faker.image.urlLoremFlickr({ category: "electronics" })
        ),
        ratings: [],
        totalRatings: 0,
      };
    });

    await Product.insertMany(products);
    console.log(`${count} products generated`);
  } catch (error) {
    console.error("Error generating products:", error);
  }
}

function generateProductTitle(category, brand) {
  const descriptors = {
    Smartphones: ["Pro", "Max", "Ultra", "Plus", "Lite", "Mini", "Edge"],
    Laptops: ["Pro", "Air", "Book", "Pad", "Note", "Studio", "Workstation"],
    Headphones: ["Pro", "Max", "Buds", "Pods", "Beats", "Sound", "Wave"],
    Smartwatches: ["Watch", "Band", "Fit", "Active", "Sport", "Pro"],
    TVs: ["Smart TV", "QLED", "OLED", "UHD", "4K", "8K", "Crystal"],
  };

  const modelNumber = faker.number.int({ min: 1, max: 15 });
  const version = String.fromCharCode(
    64 + faker.number.int({ min: 1, max: 5 })
  );

  if (descriptors[category]) {
    const descriptor = faker.helpers.arrayElement(descriptors[category]);
    return `${brand} ${category.substring(
      0,
      3
    )}-${modelNumber}${version} ${descriptor}`;
  }

  return `${brand} ${category} ${modelNumber}${version}`;
}

function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/ /g, "-")
    .replace(/[^\w-]+/g, "");
}

function generateProductDescription(category, brand) {
  const features = {
    Smartphones: [
      `${faker.number.int({ min: 5, max: 8 })}-inch display`,
      `${faker.number.int({ min: 8, max: 108 })}MP camera`,
      `${faker.number.int({ min: 3000, max: 6000 })}mAh battery`,
      "5G connectivity",
      "Face recognition",
      "In-display fingerprint sensor",
    ],
    Laptops: [
      `${faker.number.int({ min: 13, max: 17 })}-inch display`,
      `${faker.helpers.arrayElement([
        "Intel",
        "AMD",
      ])} ${faker.helpers.arrayElement([
        "i5",
        "i7",
        "Ryzen 5",
        "Ryzen 7",
      ])} processor`,
      `${faker.number.int({ min: 8, max: 32 })}GB RAM`,
      `${faker.number.int({ min: 256, max: 2000 })}GB SSD`,
      "Backlit keyboard",
      "Touchscreen",
    ],
    Headphones: [
      "Active Noise Cancellation",
      `${faker.number.int({ min: 10, max: 40 })} hours battery life`,
      "Bluetooth 5.0",
      "Built-in microphone",
      "Water resistant",
      "Foldable design",
    ],
  };

  const baseFeatures = features[category] || [
    "High quality materials",
    "Sleek design",
    "Long battery life",
    "Easy to use",
    "Premium build quality",
  ];

  const selectedFeatures = faker.helpers.arrayElements(
    baseFeatures,
    faker.number.int({ min: 3, max: baseFeatures.length })
  );

  return [
    `The ${brand} ${category} is a premium device designed for excellence.`,
    `Key features include: ${selectedFeatures.join(", ")}.`,
    `Experience the next level of technology with this amazing product.`,
  ];
}

// Tạo blog
async function generateBlogs(count = 25) {
  try {
    const categories = await BlogCategory.find().lean();
    const users = await User.find().lean();

    const blogs = Array.from({ length: count }, () => {
      const category = faker.helpers.arrayElement(categories);
      const author = faker.helpers.arrayElement(users);

      return {
        title: faker.lorem.sentence(),
        description: faker.lorem.paragraphs(3),
        category: category.title,
        image: faker.image.urlLoremFlickr({ category: "technology" }),
        author: `${author.firstname} ${author.lastname}`,
      };
    });

    await Blog.insertMany(blogs);
    console.log(`${count} blogs generated`);
  } catch (error) {
    console.error("Error generating blogs:", error);
  }
}

// Hàm chính
async function generateAllData() {
  try {
    await connectDB();
    await mongoose.connection.dropDatabase();
    console.log("Database cleared");

    await generateProductCategories();
    await generateBlogCategories();
    await generateBrands();
    await generateUsers();
    await generateProducts();
    await generateBlogs();

    console.log("All fake data generated successfully!");
  } catch (error) {
    console.error("Error in generateAllData:", error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

generateAllData();
