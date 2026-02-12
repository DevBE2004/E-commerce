const ProductController = require("../controllers/product")
const router = require("express").Router()
const { verifyAccessToken, isAdmin } = require('../middlewares/verifyToken')
const uploader = require('../config/cloudinary.config')

router.delete("/delete/:pid", [verifyAccessToken, isAdmin], ProductController.deleteProduct)
router.put("/ratings", [verifyAccessToken, isAdmin], ProductController.ratings)
router.put("/update/:pid", [verifyAccessToken, isAdmin], ProductController.updateProduct)
router.post("/create", [verifyAccessToken, isAdmin], ProductController.createProduct)
router.get("/:productid", ProductController.getProduct)
router.put("/uploadimage/:pid", [verifyAccessToken, isAdmin], uploader.array('image', 10), ProductController.uploadImageProduct)
router.get("/", ProductController.getProducts)

module.exports = router