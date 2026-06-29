import React, { useState } from "react";
import './styles.css';

import logoimage from '../../assets/logoimage.png'
import { Link } from "react-router-dom";
import api from '../../services/api';
import { FiEdit, FiCornerDownLeft, FiHeart, FiPlay, FiUser,FiUserX, FiXCircle, FiUserPlus } from "react-icons/fi";

import { useNavigate } from "react-router-dom";



export default function Login(){
const [email, setEmail] = useState('');
const [senha, setPassword] = useState('');
const navigate  = useNavigate();

async function login(event){
event.preventDefault();

const data = {
    email, senha
}

try{

    const response = await api.post('/api/Usuarios/Login',data) 
    localStorage.setItem('email', email)
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('expiration', response.data.expiration)

    navigate("/alunos")
}catch(error)
{
// alert('login falhou' + error)
 console.log(error.response);
    console.log(error.response.data);
    alert(JSON.stringify(error.response.data));
}


}

    return (

<div className="login-container">
<section className="form">

<img src={logoimage} alt="Login" id="img1" />
<form onSubmit={login}>
    <h1> Cadastro de usuário</h1>
<input placeholder="Email" value={email} onChange={e=> setEmail(e.target.value)}/>

<input type="password" placeholder="Senha" value={senha} onChange={e=> setPassword(e.target.value)}/>
<button className="button" type="submit">Login</button>
</form>
 <Link  className="back-link" to="/aluno/novo">
        <FiUserPlus size={25} color="#17202a"/>

    Ainda não tem cadastro? Resgistre-se!
    </Link> 
</section>
</div>
    )
}