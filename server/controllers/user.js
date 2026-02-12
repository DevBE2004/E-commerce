const User = require('../models/User')
const asyncHandler = require('express-async-handler')
const { generateAccessToken, generateRefreshToken } = require('../middlewares/jwt')
const jwt = require('jsonwebtoken')
const sendEmail = require('../utils/sendMail')
const crypto = require('crypto')

const register = asyncHandler(async (req, res) => {
  const { email, password, firstname, lastname } = req.body
  if (!email || !password || !firstname || !lastname) {
    return res.status(400).json({
      succes: false,
      message: 'vui lòng nhập đầy đủ thông tin',
    })
  }
  const user = await User.findOne({ email })
  if (user) {
    throw new Error(`User đã tồn tại`)
  } else {
    const newUser = await User.create(req.body)
    return res.status(200).json({
      success: newUser ? 'tạo tài khoản thành công!' : 'tạo tài khoản thất bại',
    })
  }
})
//rftoken => cấp mới 1 accesstoken
//accessToken => xác thực người dùng,phân quyền người dùng
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'tài khoản hoặc mật khẩu sai!',
    })
  }
  //plain object
  const response = await User.findOne({ email })
  if (response && (await response.isCorrectPassword(password))) {
    // tách passwords và role ra khỏi response
    const { password, role, refreshToken, ...userData } = response.toObject()
    // tạo accesstoken
    const accessToken = generateAccessToken(response._id, role)
    // tạo refreshToken
    const newrefreshToken = generateRefreshToken(response._id)
    // lưu refreshToken vào db
    await User.findByIdAndUpdate(response._id, { refreshToken: newrefreshToken }, { new: true })
    //lưu rftoken vào cookie
    res.cookie('refreshToken', newrefreshToken, {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      httpOnly: true,
    })
    return res.status(200).json({
      success: true,
      message: 'đăng nhập thành công',
      accessToken,
      userData,
    })
  } else {
    throw new Error('mật khẩu sai!')
  }
})
const getCurrent = asyncHandler(async (req, res) => {
  const { _id } = req.user
  const user = await User.findById(_id).select('-refreshToken -password -role')
  return res.status(200).json({
    success: user ? true : false,
    rs: user ? user : 'không có người dùng',
  })
})

const refreshTokenAccessToken = asyncHandler(async (req, res) => {
  //lấy rftoken từ cookies
  const cookie = req.cookies
  // check xem có token hay k
  if (!cookie && !cookie.refreshToken) {
    throw new Error('không có refreshtokn trong cookie')
  }
  // token có còn hạn không
  const rs = await jwt.verify(cookie.refreshToken, process.env.JWT_SECRET)
  const responese = await User.findById({ _id: rs._id, refreshToken: cookie.refreshToken })
  return res.status(200).json({
    success: responese ? true : false,
    newAccessToken: responese
      ? generateAccessToken(responese._id, responese.role)
      : 'refeshtoken không khớp với dữ liệu',
  })
})
const logout = asyncHandler(async (req, res) => {
  const cookie = req.cookies
  if (!cookie || !cookie.refreshToken) throw new Error('không có refresh token')
  // Xóa rftoken ở Db
  await User.findOneAndUpdate(
    { refreshToken: cookie.refreshToken },
    { refreshToken: '' },
    { new: true },
  )
  // Xóa rftoken ở cookie
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: true,
  })
  return res.status(200).json({
    success: true,
    mes: 'đã đăng xuất',
  })
})

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.query
  if (!email) throw new Error('không được để trống email')
  const user = await User.findOne({ email })
  if (!user) throw new Error('Email không tồn tại')
  const resetToken = user.createPasswordChangeToken()
  await user.save()

  const html = `
<p>Vui lòng nhấp vào đây để đổi mật khẩu của bạn (hết hạn sau 15 phút):</p>
<a href="${process.env.CLIENT_URL}/reset-password/${resetToken}">
  Nhấp vào đây
</a>
`

  const data = {
    email: email,
    html,
  }
  const rs = await sendEmail(data)
  return res.status(200).json({
    success: true,
    rs,
  })
})
const resetPassword = asyncHandler(async (req, res) => {
  const { password, token } = req.body
  if (!password || !token) {
    throw new Error('thiếu dữ liệu')
  }
  const passwordResetToken = crypto.createHash('sha256').update(token).digest('hex')

  const user = await User.findOne({ passwordResetToken, passwordResetExpires: { $gt: Date.now() } }) //tìm password và tg lớn hơn tg hiện tại
  if (!user) {
    throw new Error('token reset không hợp lệ')
  }
  user.password = password
  user.passwordResetToken = undefined
  user.passwordChangedAt = Date.now()
  user.passwordResetExpires = undefined
  user.save()
  return res.status(200).json({
    success: user ? true : false,
    message: user ? 'đổi mật khẩu thành công!' : 'Đã xảy ra sự cố',
  })
})

const getUsers = asyncHandler(async (req, res) => {
  const responese = await User.find().select('-refreshToken -password -role')
  return res.status(200).json({
    success: responese ? true : false,
    user: responese,
  })
})

const deleteUser = asyncHandler(async (req, res) => {
  const { _id } = req.query
  if (!_id) throw new Error('không có id')
  const responese = await User.findByIdAndDelete(_id)
  return res.status(200).json({
    success: responese ? true : false,
    message: responese
      ? `Đã xóa người dùng có email là ${responese.email}!`
      : 'xóa người dùng thất bại!',
  })
})

const updateUser = asyncHandler(async (req, res) => {
  const { _id } = req.user
  if (!_id || Object.keys(req.body).length === 0) throw new Error('không có id')
  const responese = await User.findByIdAndUpdate(_id, req.body, { new: true }).select(
    '-password -role',
  )
  return res.status(200).json({
    success: responese ? true : false,
    updatedUser: responese ? responese : 'sửa thông tin thất bại!',
  })
})
const updateUserByAdmin = asyncHandler(async (req, res) => {
  const { userid } = req.params
  if (Object.keys(req.body).length === 0) throw new Error('không có id')
  const responese = await User.findByIdAndUpdate(userid, req.body, { new: true }).select(
    '-password -role',
  )
  return res.status(200).json({
    success: responese ? true : false,
    updatedUser: responese ? responese : 'sửa thông tin thất bại!',
  })
})
const updateAddressUser = asyncHandler(async (req, res) => {
  const { _id } = req.user
  if (!req.body.address) throw new Error('không thể thiếu địa chỉ!')
  const responese = await User.findByIdAndUpdate(
    _id,
    { $push: { address: req.body.address } },
    { new: true },
  ).select('-refreshToken -password -role')
  return res.status(200).json({
    success: responese ? true : false,
    data: responese ? responese : 'thất bại !',
  })
})

const updateCart = asyncHandler(async (req, res) => {
  const { _id } = req.user
  const { pid, color, quantity } = req.body

  // Kiểm tra thông tin truyền vào
  if (!pid || !color || !quantity) {
    throw new Error('Thiếu thông tin truyền vào!')
  }

  // Tìm người dùng dựa trên _id và chỉ lấy trường 'cart'
  const user = await User.findById(_id).select('cart')

  // Tìm sản phẩm trong giỏ hàng dựa trên pid
  const alreadyProduct = user.cart.find(el => el.product.toString() === pid)

  if (!alreadyProduct) {
    // Nếu sản phẩm chưa tồn tại trong giỏ hàng, thêm sản phẩm mới vào giỏ hàng
    const response = await User.findOneAndUpdate(
      { _id },
      { $push: { cart: { product: pid, quantity, color } } },
      { new: true },
    )
    return res.status(200).json({
      success: response ? true : false,
      data: response ? response : 'Thất bại!',
    })
  } else {
    if (alreadyProduct.color === color) {
      // Nếu sản phẩm đã tồn tại trong giỏ hàng và có cùng màu, cập nhật số lượng sản phẩm
      const response = await User.updateOne(
        { 'cart._id': alreadyProduct._id },
        { $set: { 'cart.$.quantity': quantity } },
        { new: true },
      )
      return res.status(200).json({
        success: response ? true : false,
        data: response ? response : 'Thất bại!',
      })
    } else {
      // Nếu sản phẩm đã tồn tại trong giỏ hàng nhưng có màu khác, thêm sản phẩm mới vào giỏ hàng
      const response = await User.findOneAndUpdate(
        { _id },
        { $push: { cart: { product: pid, quantity, color } } },
        { new: true },
      )
      return res.status(200).json({
        success: response ? true : false,
        data: response ? response : 'Thất bại!',
      })
    }
  }
})
module.exports = {
  register,
  login,
  getCurrent,
  refreshTokenAccessToken,
  logout,
  forgotPassword,
  resetPassword,
  getUsers,
  deleteUser,
  updateUser,
  updateUserByAdmin,
  updateAddressUser,
  updateCart,
}
