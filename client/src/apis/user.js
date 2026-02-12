import axios from '../axios'

export const apiRegister = data =>
  axios({
    url: '/user/register/',
    method: 'post',
    data,
    // withCredentials: true,
  })
export const apiFinalRegister = token =>
  axios({
    url: '/user/finalregister/' + token,
    method: 'post',
  })
export const apiLogin = data =>
  axios({
    url: '/user/login/',
    method: 'post',
    data,
  })

export const apiForgotPassword = data =>
  axios({
    url: '/user/forgot-password?email=' + data,
    method: 'get',
  })
export const apiResetPassword = data =>
  axios({
    url: `/user/resetpassword/${data.token}`,
    method: 'put',
    data,
  })
export const apiGetCurrent = () =>
  axios({
    url: '/user/current/',
    method: 'get',
  })
export const apiGetUsers = params =>
  axios({
    url: '/user/',
    method: 'get',
    params,
  })

export const apiUpdatedUsers = (data, uid) =>
  axios({
    url: '/user/' + uid,
    method: 'put',
    data,
  })
export const apiUpdatedCurrent = data =>
  axios({
    url: 'user/updateuser/',
    method: 'put',
    data,
  })

export const apiDeleteUsers = uid =>
  axios({
    url: '/user/deleteuser/' + uid,
    method: 'delete',
  })
export const apiUpdateCart = data =>
  axios({
    url: '/user/cart/',
    method: 'put',
    data,
  })
export const apiRemoveCart = (pid, color) =>
  axios({
    url: `/user/remove-cart/${pid}/${color}`,
    method: 'delete',
  })
export const apiUpdateWishlist = pid =>
  axios({
    url: `/user/wishlist/` + pid,
    method: 'put',
  })
