import React from 'react'
import { BrowserRouter , Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LoginPage from './pages/loginPage.jsx';
import RegisterPge from './pages/registerPge.jsx';

function App(){
  return (
    <BrowserRouter>
      <div className="w-full h-[100vh]"> 
       <Toaster position="top-center"/>
        <Routes path="/">
           <Route path="/*" element={<h1>Home Page</h1>}/>
           <Route path="/login" element={<LoginPage/>}/>
           <Route path="/register" element={<RegisterPge/>}/>
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App;
