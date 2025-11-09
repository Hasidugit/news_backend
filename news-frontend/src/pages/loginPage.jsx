import React from 'react'
import { Navigate } from 'react-router-dom';

const LoginPage = () => {
  return (
    <div className="w-full min-h-screen flex flex-col items-center bg-blue-100">
      <div className="flex items-center justify-center p-10 ">
        <h1 className="text-2xl font-bold"><sapn className="bg-secondary rounded-md p-2 text-white mr-2">N</sapn>NovaNews</h1>
      </div>
      <div className="flex flex-row justify-center items-center gap-2">
        <button
          onClick={() => {
            window.location.href = "/login";
          }} 
          className="w-[200px] h-[35px] bg-white rounded-md shadow-lg cursor-pointer">Login
        </button>
        <button 
          onClick={() => {
            window.location.href = "/register";
          }}
          className="w-[200px] h-[35px] bg-white rounded-md shadow-lg cursor-pointer">Register
        </button>
      </div>
      <div className="w-[410px] h-full flex flex-col bg-white shadow-lg justify-center p-5 mt-4 rounded-md border border-gray-300">
          <h1 className="text-2xl font-semibold">Welcome Back</h1>
          <p className="text-sm text-gray-600">Enter your credentials to access your account</p>
          <form className="mt-5 gap-10">
            <label>Email</label>
             <input type="text" placeholder="example@gmail.com" className="w-full h-[40px] border border-gray-300 rounded-md mt-4 p-2"/>
            <label className="mt-3">Password</label>
             <input type="password" placeholder="********" className="w-full h-[40px] border border-gray-300 rounded-md mt-4 p-2"/>
          </form>
      </div>
    </div>
  )
}

export default LoginPage;
