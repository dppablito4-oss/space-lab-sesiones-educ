import {useEffect,useRef,useState} from 'react';

import {CosmitoWidget} from './surfaces/CosmitoWidget';
import {EngineHeader} from './surfaces/EngineHeader';

export function ConnectionPage() {
    const [phase,setPhase]=useState<'ready'|'checking'|'connected'|'error'>('ready');
    const [message,setMessage]=useState('');
    const token=useRef('');
    const abort=useRef<AbortController|null>(null);
    useEffect(()=>{
        const hashParams=new URLSearchParams(window.location.hash.replace(/^#/,''));
        const searchParams=new URLSearchParams(window.location.search);
        token.current=hashParams.get('token')||searchParams.get('token')||'';
        if(window.location.hash||window.location.search){
            window.history.replaceState({},document.title,window.location.pathname);
        }
        if(!token.current){setPhase('error');setMessage('Falta el token de enlace seguro. Asegúrate de abrir la URL enviada por el ejecutable.');}
        return ()=>abort.current?.abort();
    },[]);
    useEffect(()=>{
        if(phase!=='connected')return;
        const timer=setTimeout(()=>{window.location.href='./#/app';},2200);
        return()=>clearTimeout(timer);
    },[phase]);
    async function connect() {
        if(!token.current||phase==='checking')return;
        setPhase('checking');setMessage('');
        abort.current?.abort();abort.current=new AbortController();
        const signal=abort.current.signal;
        try {
            let response:Response;
            const requestInit:RequestInit={
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({token:token.current}),
                signal,
            };
            try {response=await fetch('http://127.0.0.1:8000/verificar-token',requestInit);}
            catch(error) {if(signal.aborted)throw error;response=await fetch('http://localhost:8000/verificar-token',requestInit);}
            if(response.status===401)throw new Error('TOKEN_EXPIRED');
            if(!response.ok)throw new Error('CONNECTION_FAILED');
            const result=await response.json();
            if(result.status!=='Connected')throw new Error('CONNECTION_FAILED');
            localStorage.setItem('backend_connected','true');
            localStorage.setItem('connection_token',token.current);
            setPhase('connected');
        } catch(error) {
            if(signal.aborted)return;
            setPhase('error');
            setMessage(error instanceof Error&&error.message==='TOKEN_EXPIRED'
                ? 'El token de enlace está vencido. Abre de nuevo el enlace de vinculación en pablitopyhost.exe.'
                : 'No se pudo establecer la conexión segura. Mantén abierto pablitopyhost.exe y permite a este sitio conectarse al motor local antes de reintentar.');
        }
    }
    return <>
        <EngineHeader/>
        <main className="engine-main" aria-labelledby="title">
            <section id="card" className="engine-card">
                <h1 id="title">{phase==='connected' ? 'Motor Enlazado' : 'Enlazar motor local'}</h1>
                <p id="description">{phase==='connected'
                    ? 'El motor local está vinculado. El editor se abrirá en unos segundos.'
                    : 'Mantén abierto el motor de exportación en Windows y vincúlalo con este navegador.'}</p>
                <div id="status-message" className="engine-status" role="status">{message}</div>
                <div className="engine-actions">
                    <button id="btn-connect" className="btn-primary" type="button" onClick={()=>void connect()}
                        disabled={phase==='checking'||phase==='connected'||(phase==='error'&&!token.current)}>
                        <span id="btn-text">{phase==='checking' ? 'Comprobando conexión…' : phase==='connected' ? 'Conexión verificada' : 'Vincular con Motor Local'}</span>
                    </button>
                    <a className="btn-alternate" href="descargas_landing.html">Descargar motor local</a>
                </div>
                <div className="engine-links"><a href="./">Volver a Space Lab</a></div>
            </section>
        </main>
        <CosmitoWidget/>
    </>;
}
