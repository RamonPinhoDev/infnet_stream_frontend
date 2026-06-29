import React, {useState,useEffect}from "react";
import './styles.css';
import { Link } from "react-router-dom";
import { FiEdit, FiCornerDownLeft, FiHeart, FiPlay, FiUser,FiUserX, FiXCircle } from "react-icons/fi";
import logoCdastro from '../../assets/cadastro1.png'

import api from '../../services/api';

import { useNavigate } from "react-router-dom";
import { LuLogOut } from "react-icons/lu";



export default function Alunos(){

const [searchInput, setSearchInput] = useState('');
const [filtro, setFiltro] = useState([]);



    const[nome, setNome] = useState('');
    const[alunos, setAlunos] = useState([]);

    const email = localStorage.getItem('email');
    const token = localStorage.getItem('token');

    const navigate  = useNavigate();
    

    const authorization = {
        headers: {
            Authorization : `Bearer ${token}`
        }
    }



    const searchAlunos = (searchValue) => {
     setSearchInput(searchValue);
     if (searchInput !== '') {
         const dadosFiltrados = alunos.filter((item) => {
             return Object.values(item).join('').toLowerCase()
             .includes(searchInput.toLowerCase())
         });
         setFiltro(dadosFiltrados);
     }
     else{
         setFiltro(alunos);
     }
   }


    async function logout() {
        try{
            localStorage.clear();
            localStorage.setItem('token', '');
            authorization.headers = '';
            navigate('/')
            

        }catch(err)
        {
alert('Não foi possível fazer o logout' + err)
        }
    }


    async function addFavorito(musicaId){
console.log(musicaId);
try {
const reponse = await api.get(`/api/Usuarios/GetByEmail/${email}`,authorization)
const reponse2 = await api.get(`/api/Musica/GetMusicaById/${musicaId}`,authorization)

const iduser  =reponse.data;
const idmus = reponse2.data;
const data ={
      musicaId : idmus.musicaId,
        artista :  idmus.artista,
         nome: idmus.nome,
        banda:  idmus.banda,
        img:  idmus.img,
    }

await api.put(`api/Musica/Edit/${iduser.usuarioId}`,data, authorization)

} catch (err) {
    console.log(err.config.url);
    console.log(err.response?.status);
    console.log(err.response?.data);
}

    }


    async function editAluno(id) {
    try{
        
navigate(`/aluno/novo/${id}`)
    }catch(err)
    {
alert('não foi possivel fazer a edição '+ err)
    }    
}

  async function deleteAluno(id){
    try{
       if(window.confirm('Deseja deletar o aluno de id = ' + id + ' ?'))
       {
             await api.delete(`api/alunos/${id}`, authorization);
             setAlunos(alunos.filter(aluno => aluno.id !== id));
       }
    }catch(error){
     alert('Não foi possível excluir o dado')
    }
  }



    useEffect(() => {
    async function carregarMusicas() {
        try {
            const response = await api.get(
                `/api/Usuarios/GetByEmail/${email}`,
                authorization
            );

            const iduser = response.data;

            const response2 = await api.get(
                `/api/Musica/GetMusicaListById/${iduser.usuarioId}`,
                authorization
            );

            setAlunos(response2.data);
        } catch (err) {
            console.log(err.response?.status);
            console.log(err.response?.data);
        }
    }

    carregarMusicas();
}, []);

        


    
    return(
        <div className="aluno-container">
<header>
        <img src={logoCdastro} alt="Cadastro" width={150} height={500}/>

    <span>Bem vindo! {email}</span>
 <Link  className="back-link" to="/alunos">
            <FiCornerDownLeft size={25} color="#17202a"/>
    
        Retornar
        </Link> 
</header>


            <h1>Meus favoritos</h1>
            {searchInput.length > 0 ? (
               <ul> 
               {filtro.map(aluno => (
                    <li key={aluno.musicaId}>
                        <b>Nome:</b>{aluno.nome}<br/><br/>
                        <b>Artista:</b>{aluno.artista}<br/><br/>
                        <b>Banda:</b>{aluno.banda}<br/><br/>
                         <img src={aluno.img} alt="Banda" width={35} height={35}/><br/><br/>
                        {/* <button onClick={()=> editAluno(aluno.id)} type="button">
                            <FiEdit size="25" color="#17202a" />
                        </button> */}
                        {/* <button type="button" onClick= {()=> deleteAluno(aluno.id)}> 
                            <FiUserX size="25" color="#17202a" />
                        </button> */}
                        <button onClick={()=> addFavorito(aluno.musicaId)} type="button">
                            <FiHeart size="25" color="#17202a" />
                        </button>
                        <button type="button" onClick= {()=> deleteAluno(aluno.id)}> 
                            <FiPlay size="25" color="#17202a" />
                        </button>
                    </li>
                ))}
              </ul>
              ) : (
            <ul>
               {alunos.map(aluno=>(
                 <li key={aluno.musicaId}>
                  <b>Nome:</b>{aluno.nome}<br/><br/>
                        <b>Email:</b>{aluno.artista}<br/><br/>
                        <b>Idade:</b>{aluno.banda}<br/><br/>
                         <img src={aluno.img} alt="Banda" width={70} height={70}/><br/><br/>

                 {/* <button onClick={()=> editAluno(aluno.id)} type="button">
                     <FiEdit size="25" color="#17202a" />
                 </button> */}
                 {/* <button type="button" onClick= {()=> deleteAluno(aluno.id)}> 
                         <FiUserX size="25" color="#17202a" />
                   </button> */}
                 

                 <button type="button" to="/play"> 
                         <FiPlay size="25" color="#17202a" />
                   </button>
               </li>
                ))}
            </ul>
           )}
        </div>
     );
}
