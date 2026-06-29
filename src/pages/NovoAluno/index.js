import React, { useEffect, useState } from "react";
import  './styles.css';
import { Link, useParams } from "react-router-dom";
import { FiCornerDownLeft, FiCornerLeftDown, FiPlay, FiUser, FiUserPlus } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import api from '../../services/api';

export default function NovoAluno(){


    
const[id,setId] = useState(null);
const[nome,setNome] = useState('');
const[email,setEmail] = useState('');
const[idade,setIdade] = useState(0 );
const [senha, setPassword] = useState('');
    const navigate  = useNavigate();
const token = localStorage.getItem('token');

    

    const authorization = {
        headers: {
            Authorization : `Bearer ${token}`
        }
    }

     const {alunoId} = useParams();

    // useEffect(
    //     ()=>{
    //         if(alunoId === '0')
    //             return;
    //         else
    //             loadAluno();
    //     }, alunoId
    // )

// async function loadAluno() {
//     try{
//         console.log(alunoId)
// const response = await api.get(`/api/alunos/${alunoId}`,authorization)





// setId(response.data.id);
// setNome(response.data.nome);
// setEmail(response.data.email);
// setIdade(response.data.idade);

//     }catch(err){
// alert('Erro ao recupear dados'+err);
// navigate('/alunos')
//     }
// }

async function saveOrUpdate(event) {
    event.preventDefault();
    const data ={
        nome,
        email,
        senha
    }
    try{
   
        await api.post('/api/Usuarios/Register', data, authorization)
    

    }catch(err){
        alert('Erro ao gravar dados' + err)
    }

    navigate('/alunos');
}

    return(
        <div className="novo-aluno-container">
        <div className="content">
   
    <section className="form">
   <FiUserPlus size={105} color="#17202a"/>
    <h1>{alunoId === '0'? " Incluir novo usuário" : "Alualizar aluno"}</h1>
    <Link  className="back-link" to="/">
        <FiCornerDownLeft size={25} color="#17202a"/>

    Retornar
    </Link> 
    </section>
 <form onSubmit={saveOrUpdate}>
    
 <input placeholder="Nome"  onChange={e=> setNome(e.target.value)}/>
    <input placeholder="Email"  onChange={e=> setEmail(e.target.value)}/>

<input type="password" placeholder="Senha"  onChange={e=> setPassword(e.target.value)}/>
<button className="button" type="submit">Cadastro</button>


    </form>


        </div>
        </div>
    )
}