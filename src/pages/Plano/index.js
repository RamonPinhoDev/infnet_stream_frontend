
import  './styles.css';

import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';
import { Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { resumeAndPrerenderToNodeStream } from 'react-dom/static';
import logoCdastro from '../../assets/music1.png'
import { Link } from "react-router-dom";
import { FiEdit, FiCornerDownLeft, FiHeart, FiPlay, FiUser,FiUserX, FiXCircle } from "react-icons/fi";

const pedido = function(){
  alert('Pedido adiquirido com sucesso')
}

export default function Planos(){



  return (
    <div className="aluno-container">
      <br/>
      <h3>Planos</h3>
       <Link  className="back-link" to="/alunos">
            <FiCornerDownLeft size={25} color="#17202a"/>
    
        Retornar
        </Link> 
      <header >
      
     
      </header>
      <table className='table table-bordered'>
        <thead>
          <tr>
          
            <th>Tipo</th>
            <th>Valor</th>
            
            <th>Operação</th>
          </tr>
        </thead>
        <tbody>

  <tr >
<td><img src={logoCdastro} alt="Cadastro" width={100} height={100}/>Básico</td>
<td>2</td>


<td>

<button className="btn btn-primary" onClick={()=>pedido()}>Adcionar Plano</button>

</td>


  </tr>
   <tr >
<td><img src={logoCdastro} alt="Cadastro" width={100} height={100}/> Intermediário </td>
<td>2</td>


<td>

<button className="btn btn-primary"  onClick={()=>pedido()}>Adcionar Plano</button>
</td>


  </tr>
   <tr >
<td><img src={logoCdastro} alt="Cadastro" width={100} height={100}/>Avançado</td>
<td>2</td>


<td>

<button className="btn btn-primary"  onClick={()=>pedido()}>Adcionar Plano</button>

</td>


  </tr>


        </tbody>
      </table>



    </div>
  );


}