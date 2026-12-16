import {useLayoutEffect, useRef, useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {ArrowLeft, FolderKanban, LayoutGrid, Library, Menu, PanelLeftClose, PanelLeftOpen, Plus, Shield, X} from 'lucide-react';
import type {Bridge, Snapshot} from './bridge';

function NavIcon({name,size=19}:{name:string;size?:number}) {
    if (name === 'nueva-sesion') return <Plus size={size} aria-hidden="true"/>;
    if (name === 'mi-espacio') return <LayoutGrid size={size} aria-hidden="true"/>;
    if (name === 'unidades-experiencias') return <FolderKanban size={size} aria-hidden="true"/>;
    if (name === 'mi-biblioteca') return <Library size={size} aria-hidden="true"/>;
    return <LayoutGrid size={size} aria-hidden="true"/>;
}

/** A single navigation instance survives transitions between the domain surfaces. */
export function WorkspaceNavigation({bridge,state}:{bridge:Bridge;state:Snapshot}) {
    const [open,setOpen]=useState(false);
    const [collapsed,setCollapsed]=useState(false);
    const desktopSections=useRef<HTMLDivElement>(null);
    const [drawerSections,setDrawerSections]=useState<HTMLDivElement|null>(null);
    const editor=state.view==='legacy' && ['advanced','document'].includes(state.legacyDestination);
    const visible=!(state.view==='legacy' && state.legacyDestination==='landing');
    const active=state.view==='planning' ? 'planning' : state.view==='wizard' ? 'create'
        : state.legacyDestination==='library' || location.hash==='#/sessions' ? 'library'
        : state.legacyDestination==='home' ? 'home' : 'document';
    useLayoutEffect(()=>{
        if(visible) document.body.dataset.workspaceNav=collapsed ? 'collapsed' : 'expanded';
        else delete document.body.dataset.workspaceNav;
        return ()=>{delete document.body.dataset.workspaceNav;};
    },[visible,collapsed]);
    useLayoutEffect(()=>{
        const controls=document.getElementById('workflow-controls');
        const host=open ? drawerSections : desktopSections.current;
        if (!editor || !controls || !host || !controls.parentElement) return;
        // Keep the existing buttons and their controller bindings across both navigation layouts.
        const originalParent=controls.parentElement;
        const next=controls.nextSibling;
        const chooseSection=()=>setOpen(false);
        host.appendChild(controls);
        if (open) controls.addEventListener('click',chooseSection);
        return ()=>{
            controls.removeEventListener('click',chooseSection);
            originalParent.insertBefore(controls,next?.parentNode===originalParent ? next : null);
        };
    },[editor,open,drawerSections]);

    async function navigate(action:()=>unknown) {
        setOpen(false);
        // Release the drawer focus trap before domain dialogs claim focus.
        await new Promise(resolve=>requestAnimationFrame(resolve));
        action();
    }
    const items=[
        {id:'home',label:'Mi espacio',icon:'mi-espacio',action:()=>bridge.showLegacy('home')},
        {id:'planning',label:'Unidades y experiencias',icon:'unidades-experiencias',action:()=>bridge.openPlanning()},
        {id:'library',label:'Mi biblioteca',icon:'mi-biblioteca',action:()=>bridge.showLegacy('library')}
    ];
    const contents=<>
        <div className="sl-brand"><span className="sl-brand-symbol"><img className="sl-brand-logo" src="assets/favicon.svg" alt="" width="40" height="40"/></span><span className="workspace-nav-copy">Space Lab<small>Sesiones educativas</small></span></div>
        <button type="button" className="sl-create-button" title="Nueva sesión" aria-label="Nueva sesión" aria-current={active==='create' ? 'page' : undefined} onClick={()=>void navigate(async()=>{
            if(await bridge.newSession()) bridge.setField('duracion','90 min');
        })}><NavIcon name="nueva-sesion" size={19}/><span className="workspace-nav-copy">Nueva sesión</span></button>
        <nav aria-label="Navegación principal" className="sl-nav">{items.map(({id,label,icon,action})=><button key={id} type="button" title={label} aria-label={label} className={active===id?'active':undefined} aria-current={active===id?'page':undefined} onClick={()=>void navigate(action)}><NavIcon name={icon} size={19}/><span className="workspace-nav-copy">{label}</span>{active===id&&<span className="sl-nav-dot"/>}</button>)}{state.account.isAdmin && <a href="admin.html" className="workspace-admin-link" title="Panel Admin" aria-label="Panel Admin"><Shield size={19} aria-hidden="true"/><span className="workspace-nav-copy">Panel Admin</span></a>}</nav>
    </>;
    const assistant=<button type="button" className="workspace-assistant-link" aria-label="Volver al asistente" title="Volver al asistente" onClick={()=>void navigate(()=>bridge.prepare())}>
        <ArrowLeft size={18} aria-hidden="true"/><span className="workspace-nav-copy">Volver al asistente</span>
    </button>;
    return <div className="workspace-navigation" hidden={!visible}>
        <aside className={`sl-sidebar workspace-sidebar${collapsed?' is-collapsed':''}`} aria-label="Tu espacio docente">
            {contents}
            {editor && <div className="workspace-editor-nav">{assistant}<div ref={desktopSections} className="workspace-editor-sections"/></div>}
            <button type="button" className="workspace-collapse" aria-label={collapsed?'Expandir barra lateral':'Contraer barra lateral'} aria-expanded={!collapsed} onClick={()=>setCollapsed(value=>!value)}>{collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}<span className="workspace-nav-copy">Contraer menú</span></button>
        </aside>
        <Dialog.Root open={open&&visible} onOpenChange={setOpen}>
            <Dialog.Trigger asChild><button className="workspace-mobile-trigger sl-icon-button" type="button" aria-label="Abrir navegación"><Menu size={22}/></button></Dialog.Trigger>
            <Dialog.Portal container={document.getElementById('react-preview-root')}><Dialog.Overlay className="sl-dialog-overlay"/><Dialog.Content className="sl-mobile-drawer" onCloseAutoFocus={event=>{if(document.activeElement?.closest('#planning-dialog,#confirm-dialog,#auth-modal'))event.preventDefault();}}><Dialog.Title className="sl-sr-only">Navegación de Space Lab</Dialog.Title><Dialog.Description className="sl-sr-only">Accede a tu espacio y a las secciones de la sesión.</Dialog.Description><Dialog.Close className="sl-drawer-close" aria-label="Cerrar navegación"><X size={22}/></Dialog.Close>{contents}{editor && <div className="workspace-editor-nav">{assistant}<div ref={setDrawerSections} className="workspace-editor-sections"/></div>}</Dialog.Content></Dialog.Portal>
        </Dialog.Root>
    </div>;
}
