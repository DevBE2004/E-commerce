const Product = require("../models/Product");
const asyncHandler = require("express-async-handler")
const slugify = require('slugify')
const createProduct = asyncHandler(async (req, res) => {
  if (Object.keys(req.body).length === 0) {
    throw new Error("thiếu thông tin nhập vào")
  }
  if (req.body && req.body.title) {
    req.body.slug = slugify(req.body.title)
  }
  const newProduct = await Product.create(req.body)
  return res.status(200).json({
    success: newProduct ? true : false,
    createdProduct: newProduct ? newProduct : "xảy ra lỗi trong quá trình tạo!"
  })
})
const getProduct = asyncHandler(async (req, res) => {
  const { productid } = req.params
  const product = await Product.findById(productid)
  return res.status(200).json({
    success: product ? true : false,
    productData: product ? product : "đã xảy ra một lỗi!"
  })
})
//filltering, sorting & pagination
const getProducts = asyncHandler(async (req, res) => {
  const queries = { ...req.query };
  // Tách các trường đặc biệt ra khỏi query
  const excludeFields = ['limit', 'sort', 'page', 'fields'];
  excludeFields.forEach(element => delete queries[element]);

  // Format lại các operators cho đúng cú pháp của mongoose
  let queryString = JSON.stringify(queries);
  queryString = queryString.replace(/\b(gte|gt|lt|lte)\b/g, matchedElement => `$${matchedElement}`);
  const formattedQueries = JSON.parse(queryString);

  // Filtering
  if (queries?.title) {
    formattedQueries.title = {
      $regex: queries.title,
      $options: 'i', // Không phân biệt hoa thường
    };
  }

  let query = Product.find(formattedQueries);

  // Sorting
  if (req.query.sort) {
    const sortBy = req.query.sort.split(",").join(' ');
    query = query.sort(sortBy);
  }
  //field limiting
  if (req.query.fields) {
    const fileds = req.query.fields.split(',').join(' ')
    query = query.select(fileds)
  }
  //pagination
  const page = +req.query.page || 1//só trang
  const limit = +req.query.limit || process.env.LIMIT_PRODUCTS//số lượng bài trong trang
  const skip = (page - 1) * limit
  query.skip(skip).limit(limit)
  // Execute query
  const productDatas = await query.exec();
  const counts = await Product.countDocuments(formattedQueries);

  return res.status(200).json({
    success: productDatas ? true : false,
    counts,
    productDatas: productDatas ? productDatas : "Đã xảy ra một lỗi!",

  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { pid } = req.params
  if (req.body && req.body.title) req.body.slug = slugify(req.body.title)
  const updatedproduct = await Product.findByIdAndUpdate(pid, req.body, { new: true })
  return res.status(200).json({
    success: updatedproduct ? true : false,
    updatedproduct: updatedproduct ? updatedproduct : "đã xảy ra một lỗi!"
  })
})

const deleteProduct = asyncHandler(async (req, res) => {
  const { pid } = req.params
  const product = await Product.findByIdAndDelete(pid)
  return res.status(200).json({
    success: product ? true : false,
    message: product ? `Đã xóa sản phẩm ${product.title}` : "xảy ra lõi trong quá trình xóa"
  })
})
const ratings = asyncHandler(async (req, res) => {
  const { _id } = req.user;
  const { star, comment, pid } = req.body;
  if (!star || !pid) throw new Error("thiếu dữ liệu");
  let ratingProduct = await Product.findById(pid);
  const alreadyRating = ratingProduct?.ratings?.find(elm => elm.postBy.toString() === _id);
  if (alreadyRating) {
    // Cập nhật lại rating
    await Product.updateOne(
      { raitings: { $elemMatch: alreadyRating } },
      { $set: { "ratings.$.star": star, "ratings.$.comment": comment } },
      { new: true }
    );
  } else {
    // Thêm rating mới
    await Product.findByIdAndUpdate(
      pid,
      { $push: { ratings: { star, comment, postBy: _id } } },
      { new: true }
    );
  }
  //sum rating
  const updatedProduct = await Product.findById(pid);
  const ratingCount = updatedProduct.ratings.length;
  const sumRatings = updatedProduct.ratings.reduce((sum, elm) => sum + elm.star, 0);
  updatedProduct.totalRatings = Math.round(sumRatings * 10 / ratingCount) / 10
  await updatedProduct.save();
  return res.status(200).json({
    status: true,
    updatedProduct
  })
})

const uploadImageProduct = asyncHandler(async (req, res) => {
  const { pid } = req.params
  if (!req.files) throw new Error("thiếu thông tin")
  const response = await Product.findByIdAndUpdate(
    pid,
    { $push: { images: { $each: req.files.map(el => el.path) } } },
    { new: true })
  return res.json({
    status: response ? true : false,
    upload: response ? response : 'thất bại'
  })
})


module.exports = {
  createProduct,
  getProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  ratings,
  uploadImageProduct,
}