"use client";

import { useActionState, useState } from "react";
import { updateFullSettingsAction } from "@/server/actions/heroActions";
import { Button } from "@/components/ui/Button";
import { Plus, Trash2, Layout, Image as ImageIcon, Link as LinkIcon, Info, Palette } from "lucide-react";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, error: "" };

interface HeroClientProps {
  settings: any;
  footerSettings: any;
}

export default function HeroClient({ settings, footerSettings }: HeroClientProps) {
  const [state, formAction, isPending] = useActionState(updateFullSettingsAction, initialState);
  
  // Estado para las diapositivas dinámicas
  const [slides, setSlides] = useState<any[]>(
    settings.slides && settings.slides.length > 0 ? settings.slides : []
  );

  const addSlide = () => {
    if (slides.length < 5) {
      setSlides([...slides, { url: "", link: "" }]);
    }
  };

  const removeSlide = (index: number) => {
    setSlides(slides.filter((_, i) => i !== index));
  };

  const updateSlide = (index: number, field: string, value: string) => {
    const newSlides = [...slides];
    newSlides[index][field] = value;
    setSlides(newSlides);
  };

  return (
    <div className="max-w-4xl space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Personalización del Sitio</h1>
        <p className="mt-2 text-sm text-slate-500 font-medium">Configuración centralizada de identidad, hero y pie de página.</p>
      </header>

      <form action={formAction} className="space-y-10">
        {/* SECCIÓN: LOGOTIPO E IDENTIDAD */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 border-b border-slate-50 pb-4">
            <Palette className="text-slate-400" size={20} />
            <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest">Identidad de Marca (Logo)</h2>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Nombre de la Marca" name="logoText" defaultValue={settings.logoText} />
              <ColorToggleField label="Color del Logo" name="logoTextColor" defaultValue={settings.logoTextColor} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SelectField 
                label="Tamaño del Logo"
                name="logoFontSize"
                defaultValue={settings.logoFontSize}
                options={[
                  { label: "Pequeño (xl)", value: "text-xl" },
                  { label: "Normal (2xl)", value: "text-2xl" },
                  { label: "Grande (3xl)", value: "text-3xl" },
                  { label: "Muy Grande (4xl)", value: "text-4xl" },
                ]}
              />
              <SelectField 
                label="Tipografía Logo"
                name="logoFontFamily"
                defaultValue={settings.logoFontFamily}
                options={[
                  { label: "Montserrat (Arko Default)", value: "font-montserrat" },
                  { label: "Sans Serif", value: "font-sans" },
                  { label: "Serif Elegante", value: "font-serif" },
                  { label: "Monoespaciado", value: "font-mono" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SelectField 
                label="Grosor Logo"
                name="logoFontWeight"
                defaultValue={settings.logoFontWeight}
                options={[
                  { label: "Fino", value: "font-light" },
                  { label: "Normal", value: "font-normal" },
                  { label: "Seminegrita", value: "font-semibold" },
                  { label: "Black (Arko)", value: "font-black" },
                ]}
              />
              <CheckboxField label="Estilo Itálica (Logo)" name="logoItalic" defaultChecked={settings.logoItalic} />
            </div>
          </div>
        </section>

        {/* SECCIÓN: HERO SETTINGS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 border-b border-slate-50 pb-4">
            <Layout className="text-slate-400" size={20} />
            <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest">Configuración del Hero</h2>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Título Principal" name="title" defaultValue={settings.title} />
              <ColorToggleField label="Color del Título" name="titleColor" defaultValue={settings.titleColor} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SelectField 
                label="Tamaño Título"
                name="titleFontSize"
                defaultValue={settings.titleFontSize}
                options={[
                  { label: "Pequeño (3xl)", value: "text-3xl" },
                  { label: "Mediano (5xl)", value: "text-5xl" },
                  { label: "Grande (7xl)", value: "text-7xl lg:text-8xl" },
                ]}
              />
              <SelectField 
                label="Tipografía Título"
                name="titleFontFamily"
                defaultValue={settings.titleFontFamily}
                options={[
                  { label: "Montserrat", value: "font-montserrat" },
                  { label: "Sans Serif", value: "font-sans" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-50 pt-6">
              <div className="col-span-full">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Subtítulo Descriptivo</label>
                <textarea
                  name="subtitle"
                  rows={2}
                  defaultValue={settings.subtitle}
                  className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium resize-none"
                />
              </div>
              <ColorToggleField label="Color del Subtítulo" name="subtitleColor" defaultValue={settings.subtitleColor} />
              <SelectField 
                label="Tamaño Subtítulo"
                name="subtitleFontSize"
                defaultValue={settings.subtitleFontSize}
                options={[
                  { label: "Pequeño (sm)", value: "text-sm" },
                  { label: "Normal (base)", value: "text-base" },
                  { label: "Grande (lg)", value: "text-lg" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-50 pt-6">
              <SelectField 
                label="Ancho Contenido"
                name="containerWidth"
                defaultValue={settings.containerWidth}
                options={[
                  { label: "Normal", value: "max-w-2xl" },
                  { label: "Ancho", value: "max-w-4xl" },
                  { label: "Completo", value: "max-w-full" },
                ]}
              />
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Color de Fondo Hero (Fallback)</label>
                <div className="flex gap-4 items-center">
                  <input type="color" name="backgroundColor" defaultValue={settings.backgroundColor} className="h-10 w-10 rounded-lg cursor-pointer border-0 p-1" />
                  <span className="font-mono text-xs font-bold text-slate-400">{settings.backgroundColor}</span>
                </div>
              </div>
            </div>
            
            <div className="hidden">
                {/* Campos ocultos para mantener consistencia en el schema si no se modifican aquí */}
                <input type="hidden" name="titleFontWeight" value={settings.titleFontWeight} />
                <input type="hidden" name="titleItalic" value={settings.titleItalic ? "on" : "off"} />
                <input type="hidden" name="subtitleFontFamily" value={settings.subtitleFontFamily} />
                <input type="hidden" name="subtitleFontWeight" value={settings.subtitleFontWeight} />
                <input type="hidden" name="subtitleItalic" value={settings.subtitleItalic ? "on" : "off"} />
            </div>
          </div>
        </section>

        {/* SECCIÓN: CARRUSEL */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6 border-b border-slate-50 pb-4">
            <div className="flex items-center gap-2">
              <ImageIcon className="text-slate-400" size={20} />
              <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest">Carrusel Dinámico</h2>
            </div>
            <button type="button" onClick={addSlide} disabled={slides.length >= 5} className="flex items-center gap-1 text-[10px] font-black uppercase text-blue-600 disabled:opacity-50">
              <Plus size={14} /> Añadir Slide
            </button>
          </div>

          <div className="space-y-4">
            {slides.map((slide, index) => (
              <div key={index} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 relative">
                <button type="button" onClick={() => removeSlide(index)} className="absolute top-2 right-2 text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input name="slide_url" type="url" value={slide.url} onChange={(e) => updateSlide(index, "url", e.target.value)} placeholder="URL Imagen" className="block w-full rounded-lg border-0 py-2 px-4 text-xs shadow-sm ring-1 ring-slate-200" />
                  <input name="slide_link" type="text" value={slide.link} onChange={(e) => updateSlide(index, "link", e.target.value)} placeholder="Enlace (Opcional)" className="block w-full rounded-lg border-0 py-2 px-4 text-xs shadow-sm ring-1 ring-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECCIÓN: PIE DE PÁGINA */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 border-b border-slate-50 pb-4">
            <Info className="text-slate-400" size={20} />
            <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest">Configuración del Pie de Página</h2>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-full">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Descripción Footer</label>
                    <textarea name="footerDescription" rows={2} defaultValue={footerSettings.description} className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium resize-none" />
                </div>
                <ColorToggleField label="Color de Texto Footer" name="footerTextColor" defaultValue={footerSettings.textColor} />
                <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Fondo Footer</label>
                    <div className="flex gap-4 items-center">
                        <input type="color" name="footerBackgroundColor" defaultValue={footerSettings.backgroundColor} className="h-10 w-10 rounded-lg cursor-pointer border-0 p-1" />
                        <span className="font-mono text-xs font-bold text-slate-400">{footerSettings.backgroundColor}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-50 pt-6">
              <Field label="Correo Electrónico" name="footerEmail" defaultValue={footerSettings.email} type="email" />
              <Field label="Teléfono" name="footerPhone" defaultValue={footerSettings.phone} />
            </div>
            <Field label="Dirección Física" name="footerAddress" defaultValue={footerSettings.address} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-50 pt-6">
                <SelectField label="Tipografía Footer" name="footerFontFamily" defaultValue={footerSettings.fontFamily} options={[{ label: "Sans Serif", value: "font-sans" }, { label: "Montserrat", value: "font-montserrat" }]} />
                <SelectField label="Tamaño Texto" name="footerFontSize" defaultValue={footerSettings.fontSize} options={[{ label: "XS", value: "text-xs" }, { label: "SM", value: "text-sm" }, { label: "Base", value: "text-base" }]} />
            </div>
            
            <div className="hidden">
                <input type="hidden" name="footerFontWeight" value={footerSettings.fontWeight} />
                <input type="hidden" name="footerItalic" value={footerSettings.italic ? "on" : "off"} />
            </div>
          </div>
        </section>

        {state.error && <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-center"><p className="text-xs font-black text-red-600 uppercase tracking-tight">{state.error}</p></div>}
        {state.success && <div className="p-4 rounded-xl bg-green-50 border border-green-100 text-center"><p className="text-xs font-black text-green-700 uppercase tracking-tight">✓ Todos los cambios guardados con éxito</p></div>}

        <div className="sticky bottom-8 left-0 right-0 z-40">
           <Button type="submit" loading={isPending} className="w-full py-8 text-sm font-black uppercase tracking-[0.3em] bg-blue-600 hover:bg-blue-700 shadow-[0_20px_50px_rgba(37,99,235,0.3)] border-2 border-white/20 backdrop-blur-sm rounded-2xl transition-all hover:scale-[1.02] active:scale-95">
             Guardar Todos los Cambios
           </Button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, name, defaultValue, type = "text" }: any) {
  return (
    <div>
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">{label}</label>
      <input name={name} type={type} defaultValue={defaultValue} className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium transition-all" />
    </div>
  );
}

function SelectField({ label, name, defaultValue, options }: any) {
  return (
    <div>
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">{label}</label>
      <select name={name} defaultValue={defaultValue} className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium transition-all">
        {options.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    </div>
  );
}

function CheckboxField({ label, name, defaultChecked }: any) {
  return (
    <div className="flex items-center gap-3 pt-6">
      <input type="checkbox" id={name} name={name} defaultChecked={defaultChecked} className="h-5 w-5 rounded border-slate-300 text-slate-900 focus:ring-slate-900" />
      <label htmlFor={name} className="text-[10px] font-black uppercase tracking-widest text-slate-500 cursor-pointer">{label}</label>
    </div>
  );
}

function ColorToggleField({ label, name, defaultValue }: { label: string, name: string, defaultValue: string }) {
  return (
    <div>
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">{label}</label>
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
        <label className="flex items-center">
            <input type="radio" name={name} value="text-white" defaultChecked={defaultValue === "text-white"} className="peer hidden" />
            <span className="px-4 py-2 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-all peer-checked:bg-white peer-checked:text-slate-900 peer-checked:shadow-sm text-slate-500">Blanco</span>
        </label>
        <label className="flex items-center">
            <input type="radio" name={name} value="text-black" defaultChecked={defaultValue === "text-black"} className="peer hidden" />
            <span className="px-4 py-2 text-[10px] font-black uppercase rounded-lg cursor-pointer transition-all peer-checked:bg-slate-900 peer-checked:text-white peer-checked:shadow-sm text-slate-500">Negro</span>
        </label>
      </div>
    </div>
  );
}
