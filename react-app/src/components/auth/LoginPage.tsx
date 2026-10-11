import React from 'react'
import { useForm } from 'react-hook-form'

export function LoginPage() {
  const { register, handleSubmit } = useForm()
  
  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={handleSubmit((data) => console.log(data))}>
        <input {...register('username')} placeholder="Username" />
        <input {...register('password')} type="password" placeholder="Password" />
        <button type="submit">Login</button>
      </form>
    </div>
  )
}

export default LoginPage