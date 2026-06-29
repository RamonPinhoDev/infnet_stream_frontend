import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Favoritos from './pages/Favoritos';
import Play from './pages/Play';
import Alunos from './pages/Alunos';
import NovoAluno from './pages/NovoAluno';
import Plano from './pages/Plano';

export default function AppRoutes(){
    return (
        <BrowserRouter>
        <Routes >
               <Route path="/" element={<Login/>}/>
               <Route path='/alunos' element={<Alunos/>}/>
                <Route path='/favoritos' element={<Favoritos/>}/>
                <Route path='/plano' element={<Plano/>}/>
                <Route path='/play' element={<Play/>}/>
               <Route path='/aluno/novo' element={<NovoAluno/>}/>
               

          
        </Routes>   
        </BrowserRouter> 
    );
}
