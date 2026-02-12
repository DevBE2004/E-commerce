import { apiFinalRegister, apiForgotPassword, apiLogin, apiRegister } from 'apis/user'
import loginsvg from 'assets/login.svg'
import { Button, InputField, Loading } from 'components'
import { useCallback, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { showModal } from 'store/app/appSlice'
import { login } from 'store/user/userSlice'
import Swal from 'sweetalert2'
import { validate } from 'utils/helpers'
import path from 'utils/path'

const Login = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [payload, setPayload] = useState({
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    mobile: '',
  })
  const [isForgotPassword, setIsForgotPassword] = useState(false)
  const [isRegister, setIsRegister] = useState(false)
  const [searchParams] = useSearchParams()
  const resetPayload = () => {
    setPayload({
      firstname: '',
      lastname: '',
      email: '',
      password: '',
      mobile: '',
    })
  }
  const [isVeriFieldEmail, setIsVeriFieldEmail] = useState(false)
  const [invalidFields, setInvalidFields] = useState([])
  const [email, setEmail] = useState([])
  const [token, setToken] = useState('')
  const handleForgotPassword = async () => {
    const response = await apiForgotPassword(email)
    if (response.success) toast.success('Vui lòng kiểm tra email của bạn.', { theme: 'colored' })
    else toast.info('Đã xảy ra 1 lỗi vui lòng thử lại sau.', { theme: 'colored' })
  }
  useEffect(() => {
    resetPayload()
  }, [isRegister])
  //Submit
  const handleSubmit = useCallback(async () => {
    const { firstname, lastname, mobile, ...data } = payload
    const invalids = isRegister
      ? validate(payload, setInvalidFields)
      : validate(data, setInvalidFields)
    if (invalids === 0) {
      if (isRegister) {
        dispatch(showModal({ isShowModal: true, modalChildren: <Loading /> }))
        const response = await apiRegister(payload)
        dispatch(showModal({ isShowModal: false, modalChildren: null }))
        if (response.success) {
          // setIsVeriFieldEmail(true)
          setIsRegister(false)
        } else Swal.fire('Thất Bại', response.message, 'error')
      } else {
        const rs = await apiLogin(data)
        if (rs.success) {
          dispatch(
            login({
              isLogin: true,
              token: rs.accessToken,
              userData: rs.userData,
            }),
          )
          searchParams.get('redirect')
            ? navigate(searchParams.get('redirect'))
            : navigate(`/${path.HOME}`)
        } else {
          Swal.fire('Thất Bại', rs.message, 'error')
        }
      }
    }
  }, [payload, isRegister])
  const finalRegister = async () => {
    const response = await apiFinalRegister(token)
    if (response.success) {
      Swal.fire('Thành Công', response.message, 'success').then(() => {
        setIsRegister(false)
        resetPayload()
      })
    } else Swal.fire('Thất Bại', response.message, 'error')
    setIsVeriFieldEmail(false)
    setToken('')
  }
  return (
    <div className='w-screen h-screen relative'>
      {/* {isVeriFieldEmail && (
        <div className='fixed inset-0 bg-black/50 z-50 flex items-center justify-center'>
          <div className='bg-white w-[420px] rounded-xl shadow-xl p-8'>
            <h4 className='text-lg font-semibold text-gray-800 mb-4 text-center'>
              🔐 Kiểm tra email của bạn
            </h4>

            <p className='text-sm text-gray-500 mb-6 text-center'>
              Vui lòng nhập mã xác nhận đã được gửi qua email
            </p>

            <input
              type='text'
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder='Nhập mã xác nhận'
              className='w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 mb-4'
            />

            <button
              type='button'
              onClick={finalRegister}
              className='w-full py-3 bg-blue-600 hover:bg-blue-700 transition text-white font-semibold rounded-lg'
            >
              Xác nhận
            </button>
          </div>
        </div>
      )} */}
      {isForgotPassword && (
        <div className='absolute animate-slide-right top-0 left-0 bottom-0 right-0 bg-white flex flex-col items-center py-8 z-50'>
          <div className='flex flex-col gap-4'>
            <label htmlFor='email'>Enter your email: </label>
            <input
              type='text'
              id='email'
              className='w-[800px] pb-2 border-b outline-none'
              placeholder='Example: email@gmail.com'
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <div className='flex items-center justify-end w-full gap-4'>
              <Button
                children='Submit'
                handleOnClick={handleForgotPassword}
                style='px-4 py-2 rounded-md text-white bg-blue-500 text-semibold my-2'
              />
              <Button children='Back' handleOnClick={() => setIsForgotPassword(false)} />
            </div>
          </div>
        </div>
      )}
      <img src={loginsvg} alt='' className='w-full h-full object-cover' />
      <div className='absolute top-[200px] left-[500px]'>
        <div className='flex flex-col p-8 bg-white rounded-md min-w-[500px] absolute gap-2'>
          <h1 className='font-semibold flex items-center justify-center mb-8 uppercase text-[24px]'>
            {isRegister ? 'Register' : 'Login'}
          </h1>
          {isRegister && (
            <div className='flex items-center justify-center'>
              <InputField
                value={payload.firstname}
                setValue={setPayload}
                nameKey={'firstname'}
                invalidFields={invalidFields}
                setInvalidFields={setInvalidFields}
              />
              <InputField
                value={payload.lastname}
                setValue={setPayload}
                nameKey={'lastname'}
                invalidFields={invalidFields}
                setInvalidFields={setInvalidFields}
              />
            </div>
          )}
          {isRegister && (
            <InputField
              value={payload.mobile}
              setValue={setPayload}
              nameKey={'mobile'}
              invalidFields={invalidFields}
              setInvalidFields={setInvalidFields}
            />
          )}
          <InputField
            value={payload.email}
            setValue={setPayload}
            nameKey={'email'}
            invalidFields={invalidFields}
            setInvalidFields={setInvalidFields}
          />
          <InputField
            value={payload.password}
            setValue={setPayload}
            nameKey={'password'}
            type='password'
            invalidFields={invalidFields}
            setInvalidFields={setInvalidFields}
          />
          <Button children={isRegister ? 'Resgister' : 'Login'} handleOnClick={handleSubmit} fw />
          {!isRegister && (
            <div className='flex justify-between'>
              <span
                onClick={() => setIsForgotPassword(true)}
                className='text-blue-500 hover:underline cursor-pointer'
              >
                Forgot your account?
              </span>
              <span
                className='text-blue-500 hover:underline cursor-pointer'
                onClick={() => setIsRegister(true)}
              >
                Create account
              </span>
            </div>
          )}
          {isRegister && (
            <span
              className='text-blue-500 hover:underline cursor-pointer'
              onClick={() => setIsRegister(false)}
            >
              Back
            </span>
          )}
          <Link
            className='flex justify-center items-center hover:underline text-blue-500 cursor-pointer'
            to={`/${path.HOME}`}
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login
