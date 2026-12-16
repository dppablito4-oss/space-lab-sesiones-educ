import {BookOpen, Building2, Clock3, GraduationCap, Sprout} from 'lucide-react';
import {Disclosure, FormField, SectionHeading} from './components';
import type {Bridge, Field, Snapshot} from './bridge';

const levels=[
    {value:'INICIAL', label:'Inicial', Icon:Sprout},
    {value:'PRIMARIA', label:'Primaria', Icon:BookOpen},
    {value:'SECUNDARIA', label:'Secundaria', Icon:GraduationCap}
];
const durationPresets=[45,60,90,120];

export function DataStep({state,bridge,errors}:{state:Snapshot;bridge:Bridge;errors:Partial<Record<Field,string>>}) {
    const validGrade=state.grades.includes(state.fields.grado);
    const selectedMinutes=Number(state.fields.duracion.match(/^\s*(\d+)\s*(?:min(?:utos)?\.?)?\s*$/i)?.[1]);
    const grades=[{value:'',label:state.fields.nivel==='INICIAL' ? 'Selecciona la edad' : 'Selecciona el grado'},
        ...state.grades.map(value=>({value,label:value.includes('años') ? value : `${value.replace('°','.º')} grado`}))];
    if (state.fields.grado && !validGrade) grades.push({value:state.fields.grado,label:`${state.fields.grado} · revisa el nivel`});
    return <section className="sl-card sl-main-card" aria-labelledby="react-step-heading">
        <SectionHeading icon={GraduationCap} title="Cuéntanos sobre tu clase" description="Elige el grupo, el área y la duración de la clase."/>
        <div className="sl-form-body">
            <fieldset className="sl-choice-field">
                <legend>Nivel educativo</legend>
                <div className="sl-levels">
                    {levels.map(({value,label,Icon}) => <label key={value} className="sl-choice sl-level">
                        <input type="radio" name="react-level" value={value} checked={state.fields.nivel===value} onChange={()=>bridge.setField('nivel',value)}/>
                        <Icon size={20} aria-hidden="true"/>
                        <span>{label}</span>
                    </label>)}
                </div>
            </fieldset>
            <div className="sl-field-grid">
                <FormField name="grado" label={state.fields.nivel==='INICIAL' ? 'Edad de tus estudiantes' : 'Grado de tus estudiantes'} state={state} bridge={bridge} options={grades} error={errors.grado}/>
                <FormField name="area" label="Área curricular" state={state} bridge={bridge} options={state.areas.map(o=>o.value ? o : {...o,label:'Selecciona un área'})} error={errors.area}/>
                <FormField name="titulo" label="¿Qué aprenderán hoy?" state={state} bridge={bridge} placeholder="Ej. Descubrimos las matemáticas en nuestro mercado" hint="Dale un título que describa el aprendizaje de la sesión." error={errors.titulo} wide/>
                <div className="sl-duration sl-wide">
                    <fieldset className="sl-choice-field">
                        <legend><Clock3 size={17} aria-hidden="true"/> Duraciones habituales</legend>
                        <div className="sl-duration-options">
                            {durationPresets.map(minutes=><label key={minutes} className="sl-choice">
                                <input type="radio" name="react-duration" value={minutes} checked={selectedMinutes===minutes} onChange={()=>bridge.setField('duracion',`${minutes} min`)}/>
                                <span>{minutes} min</span>
                            </label>)}
                        </div>
                    </fieldset>
                    <FormField name="duracion" label="Duración en minutos" state={state} bridge={bridge} placeholder="Ej. 80 min" error={errors.duracion}/>
                </div>
            </div>
            <Disclosure icon={Building2} title="Tu institución y tu aula" note="Opcional · puedes completarlo después">
                <div className="sl-field-grid"><FormField name="institucion" label="Institución educativa" state={state} bridge={bridge} wide/>
                    <FormField name="docente" label="Docente" state={state} bridge={bridge}/><FormField name="seccion" label="Sección" state={state} bridge={bridge} placeholder="Ej. A"/>
                    <FormField name="director" label="Director/a" state={state} bridge={bridge}/><FormField name="ugel" label="UGEL" state={state} bridge={bridge}/>
                </div><p className="sl-small-note">Usamos los datos disponibles de tu perfil sin reemplazar lo que ya escribiste.</p>
            </Disclosure>
        </div>
    </section>;
}
