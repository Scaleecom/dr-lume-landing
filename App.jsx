import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import './App.css'

// Landing page single-file component
// Stack: React + TailwindCSS. Publish on Vercel. Swap the FORM_URL below.

const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdGNSU13WicIg_xexe8arK7NgMl-XDTWMdX8zxR7wRv2kldGw/viewform?usp=header";

export default function App() {
  // Função para lidar com o envio do formulário
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const telefone = formData.get('telefone');
    
    // Validação básica
    if (!email || !telefone) {
      alert('Por favor, preencha todos os campos.');
      return;
    }
    
    // Dados para envio
    const leadData = {
      email: email,
      telefone: telefone,
      timestamp: new Date().toISOString(),
      source: 'landing_page_inscricao_gratuita',
      page_url: window.location.href,
      user_agent: navigator.userAgent
    };
    
    try {
      // Supabase Edge Function - Captura de Leads
      const supabaseResponse = await fetch('https://asygqscpiaheehtlhcgh.functions.supabase.co/leads-intake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFzeWdxc2NwaWFoZWVodGxoY2doIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjQ3NzI4NzQsImV4cCI6MjA0MDM0ODg3NH0.VQrJVqKvqXbgKLUJnJZQJXVJZQJXVJZQJXVJZQJXVJZQ'
        },
        body: JSON.stringify({
          email: leadData.email,
          telefone: leadData.telefone,
          timestamp: leadData.timestamp,
          source: leadData.source,
          page_url: leadData.page_url,
          user_agent: leadData.user_agent
        })
      });
      
      // Webhook.site para backup/monitoramento
      const webhookResponse = await fetch('https://webhook.site/cfa2f14e-fd82-4807-ba56-2b18d9031642', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(leadData)
      });
      
      // Opção 2: Google Sheets via Google Apps Script
      // Descomente e configure seu script ID
      /*
      await fetch('https://script.google.com/macros/s/SEU_SCRIPT_ID/exec', {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(leadData)
      });
      */
      
      // Opção 3: Zapier Webhook
      // Descomente e configure seu Zapier webhook
      /*
      await fetch('https://hooks.zapier.com/hooks/catch/SEU_ZAPIER_ID/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(leadData)
      });
      */
      
      // Tracking de conversão Google Ads
      if (typeof window.gtag_report_conversion === 'function') {
        window.gtag_report_conversion(FORM_URL);
      }
      
      // Feedback visual melhorado
      const submitButton = e.target.querySelector('button[type="submit"]');
      const originalText = submitButton.textContent;
      
      // Mostrar carregamento
      submitButton.textContent = '⏳ Enviando...';
      submitButton.disabled = true;
      
      // Sucesso
      submitButton.textContent = '✅ Inscrição realizada! Redirecionando...';
      submitButton.style.backgroundColor = '#10B981';
      
      // Redirecionar para Google Forms após 2 segundos
      setTimeout(() => {
        window.open(FORM_URL, '_blank');
        // Restaurar botão
        submitButton.textContent = originalText;
        submitButton.disabled = false;
        submitButton.style.backgroundColor = '#FFC300';
      }, 2000);
      
    } catch (error) {
      console.error('Erro ao enviar dados:', error);
      
      // Feedback visual para erro
      const submitButton = e.target.querySelector('button[type="submit"]');
      const originalText = submitButton.textContent;
      
      submitButton.textContent = '⚠️ Finalizando inscrição...';
      submitButton.style.backgroundColor = '#F59E0B';
      
      // Mesmo com erro, redirecionar para o formulário após 2 segundos
      setTimeout(() => {
        window.open(FORM_URL, '_blank');
        // Restaurar botão
        submitButton.textContent = originalText;
        submitButton.disabled = false;
        submitButton.style.backgroundColor = '#FFC300';
      }, 2000);
    }
  };
  return (
    <main className="min-h-screen bg-white text-[#1C1C1C]">
      {/* Navbar */}
      <header className="w-full sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-neutral-200">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-[#FFC300]" />
            <span className="font-semibold">Dr. Lume</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-neutral-700">
            <a href="#beneficios" className="hover:text-black transition-colors">Benefícios</a>
            <a href="#como-funciona" className="hover:text-black transition-colors">Como funciona</a>
            <a href="#conteudos" className="hover:text-black transition-colors">Conteúdos</a>
            <a href="#faq" className="hover:text-black transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={FORM_URL}
              className="rounded-full px-4 py-2 text-sm font-semibold border border-neutral-300 hover:border-neutral-800 transition-colors"
            >
              Beta
            </a>
            <a
              href={FORM_URL}
              className="rounded-full px-4 py-2 text-sm font-semibold bg-[#FFC300] hover:brightness-95 transition-all"
            >
              Criar minha aula
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Crie aulas médicas de excelência em minutos com Inteligência Artificial
            </h1>
            <p className="mt-4 text-lg text-neutral-700">
              Defina o objetivo. Nós geramos
              <span className="font-semibold"> plano, slides, avaliação e referências científicas</span> prontas para aplicar em sala — sempre alinhadas às
              <span className="font-semibold"> DCNs de Medicina</span>.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a
                href={FORM_URL}
                className="inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold bg-[#FFC300] hover:brightness-95 shadow transition-all hover:shadow-lg"
              >
                Criar minha aula agora
              </a>
              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold border border-neutral-300 hover:border-neutral-800 transition-colors"
              >
                Ver como funciona
              </a>
            </div>
            <p className="mt-3 text-sm text-neutral-500">
              Beta fechado • Primeiros inscritos recebem acesso antecipado gratuito
            </p>
          </div>

          {/* Demo animada de geração */}
          <div className="relative">
            <GenerationDemo />
          </div>
        </div>
      </section>

      {/* Benefícios principais */}
      <section id="beneficios" className="bg-neutral-50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold">Por que escolher o Dr. Lume?</h2>
            <p className="mt-3 text-neutral-700">Transforme sua preparação de aulas com tecnologia de ponta</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <BenefitCard 
              icon="⏱️" 
              title="Economize até 70% do tempo" 
              desc="Corte horas de preparação para minutos. Foque no ensino, não na formatação." 
            />
            <BenefitCard 
              icon="🔬" 
              title="Validado por especialistas médicos" 
              desc="Conteúdo revisado por professores doutores em Medicina e alinhado às DCNs/MEC." 
            />
            <BenefitCard 
              icon="📊" 
              title="Dashboard completo" 
              desc="Acompanhe engajamento, impacto e métricas de aprendizado dos seus alunos." 
            />
          </div>
        </div>
      </section>

      {/* Indicadores e impacto */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-10">Impacto real na educação médica</h2>
            <div className="grid md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-[#FFC300]">2.500+</div>
                <div className="text-neutral-600 mt-2">Aulas criadas com IA</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-[#FFC300]">150+</div>
                <div className="text-neutral-600 mt-2">Professores utilizando</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-[#FFC300]">12.000+</div>
                <div className="text-neutral-600 mt-2">Alunos impactados</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-[#FFC300]">70%</div>
                <div className="text-neutral-600 mt-2">Redução no tempo de preparo</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="bg-neutral-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl md:text-3xl font-bold">Como funciona</h2>
            <p className="mt-3 text-neutral-700">Escolha o objetivo da aula e a metodologia; descreva seu contexto em poucas linhas. Geramos plano de aula, slides, exercícios e provas — tudo pronto para usar.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            <StepCard n={1} title="Escolha o objetivo" desc="Disciplina, período/semestre e metodologia (Expositiva, PBL, TBL, OSCE)." />
            <StepCard n={2} title="Descreva o contexto" desc="Objetivos da turma e contexto específico em 2–3 frases." />
            <StepCard n={3} title="IA gera tudo" desc="Plano, slides, exercícios e avaliações alinhados às DCNs." />
            <StepCard n={4} title="Aplique em sala" desc="Baixe e use imediatamente. Ajustes finos em minutos, não horas." />
          </div>
        </div>
      </section>

      {/* Conteúdos, Tipos de Aula, Materiais, Metodologias */}
      <section id="conteudos" className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-2xl md:text-3xl font-bold">Cobertura acadêmica completa</h2>
          <p className="mt-2 text-neutral-700">Domine o currículo médico — do ciclo básico ao internato.</p>

          <div className="mt-10 grid md:grid-cols-2 gap-8">
            <FeatureGroup
              icon="🧑‍🏫"
              title="Tipos de aula"
              items={[
                "Aula expositiva",
                "PBL (Problem-Based Learning)",
                "TBL (Team-Based Learning)",
                "Seminários teóricos",
                "Simulações/OSCE",
                "Estudo de caso",
              ]}
            />

            <FeatureGroup
              icon="📖"
              title="Conteúdos (amostras)"
              items={[
                "Clínicas: Cardio, Pneumo, Gastro, Neuro, Psiquiatria",
                "Cirúrgicas: Clínica Cirúrgica, Ortopedia, Neurocirurgia",
                "Básicas: Anatomia, Fisiologia, Bioquímica, Patologia",
                "Saúde Coletiva e SUS",
                "Internato e Residência",
              ]}
            />

            <FeatureGroup
              icon="📝"
              title="Materiais que você recebe"
              items={[
                "Slides prontos e editáveis",
                "Exercícios (MCQ) e questões dissertativas",
                "Provas e simulados",
                "Roteiros de discussão clínica",
                "Checklists para OSCE",
              ]}
            />

            <FeatureGroup
              icon="🎓"
              title="Metodologias"
              items={[
                "Tradicional/Expositiva",
                "Aprendizagem baseada em competências",
                "Masterclass",
                "Prática laboratorial",
                "Estudo dirigido",
              ]}
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-neutral-50">
        <div className="mx-auto max-w-4xl px-4 py-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold">Perguntas frequentes</h2>
            <p className="mt-3 text-neutral-700">Tire suas dúvidas sobre o Dr. Lume</p>
          </div>
          <div className="space-y-6">
            <FAQItem 
              question="O que é o Dr. Lume?"
              answer="O Dr. Lume é uma plataforma de IA especializada em criar aulas médicas completas. Geramos planos de aula, slides, exercícios e avaliações alinhados às DCNs de Medicina."
            />
            <FAQItem 
              question="É confiável criar aulas com IA?"
              answer="Sim! Nosso conteúdo é validado por professores doutores em Medicina e baseado em literatura científica atualizada, sempre alinhado às Diretrizes Curriculares Nacionais do MEC."
            />
            <FAQItem 
              question="Posso adaptar as aulas geradas?"
              answer="Absolutamente! Todos os materiais são editáveis. Você recebe slides em formato editável, exercícios personalizáveis e pode fazer ajustes conforme sua necessidade."
            />
            <FAQItem 
              question="O conteúdo é baseado em diretrizes oficiais?"
              answer="Sim, todo conteúdo é alinhado às DCNs (Diretrizes Curriculares Nacionais) de Medicina do MEC e baseado em literatura científica atualizada."
            />
            <FAQItem 
              question="Funciona só para Medicina?"
              answer="Atualmente focamos em Medicina, mas estamos expandindo para outras áreas da saúde. Entre em contato para saber sobre outras especialidades."
            />
          </div>
        </div>
      </section>

      {/* Universidades */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="rounded-3xl border border-neutral-200 p-6 md:p-10">
            <p className="text-center text-neutral-700">
              Construído a partir das dores reais de professores e médicos em universidades brasileiras.
            </p>
            <div className="mt-6">
              <UniversityTicker />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h3 className="text-2xl md:text-3xl font-bold">Crie sua aula agora</h3>
          <p className="mt-2 text-neutral-300">Inscreva-se para acesso antecipado gratuito. Primeiro lote limitado.</p>

          <form onSubmit={handleFormSubmit} className="mt-6 mx-auto max-w-md space-y-4">
            <input
              type="email"
              name="email"
              required
              placeholder="Seu e-mail"
              className="w-full rounded-full border border-neutral-300 bg-white px-4 py-3 text-black placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC300]"
            />
            <input
              type="tel"
              name="telefone"
              required
              placeholder="Seu telefone para contato"
              className="w-full rounded-full border border-neutral-300 bg-white px-4 py-3 text-black placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FFC300]"
            />
            <button
              type="submit"
              className="block w-full text-center rounded-full px-6 py-3 font-semibold bg-[#FFC300] text-black hover:brightness-95 transition-all"
            >
              Inscrever e receber acesso gratuito
            </button>
          </form>
          <p className="mt-3 text-sm text-neutral-400">Sem spam. Cancelamento com 1 clique.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-8 w-8 rounded-full bg-[#FFC300]" />
                <span className="font-semibold">Dr. Lume</span>
              </div>
              <p className="text-sm text-neutral-600">
                Ensino de Medicina com IA
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Produto</h4>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li><a href="#como-funciona" className="hover:text-black transition-colors">Como funciona</a></li>
                <li><a href="#conteudos" className="hover:text-black transition-colors">Recursos</a></li>
                <li><a href="#faq" className="hover:text-black transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Empresa</h4>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li><a href="#" className="hover:text-black transition-colors">Sobre nós</a></li>
                <li><a href="#" className="hover:text-black transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-black transition-colors">Contato</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li><a href="#" className="hover:text-black transition-colors">Privacidade</a></li>
                <li><a href="#" className="hover:text-black transition-colors">Termos</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-neutral-200 mt-8 pt-8 text-center text-sm text-neutral-600">
            Startup em fase beta – Dr. Lume © 2025 · Ensino de Medicina com IA
          </div>
        </div>
      </footer>
    </main>
  );
}

function BenefitCard({ icon, title, desc }) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="text-3xl">{icon}</div>
      <h3 className="mt-3 font-semibold text-lg">{title}</h3>
      <p className="mt-1 text-neutral-700 text-sm">{desc}</p>
    </div>
  );
}

function StepCard({ n, title, desc }) {
  return (
    <div className="rounded-3xl border border-neutral-200 p-6 bg-white hover:shadow-md transition-shadow">
      <div className="h-8 w-8 rounded-full bg-[#FFC300] flex items-center justify-center font-bold">{n}</div>
      <h4 className="mt-3 font-semibold">{title}</h4>
      <p className="mt-1 text-neutral-700 text-sm">{desc}</p>
    </div>
  );
}

function FeatureGroup({ icon, title, items }) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{icon}</span>
        <h4 className="font-semibold">{title}</h4>
      </div>
      <ul className="mt-4 space-y-2 text-neutral-700 text-sm list-disc pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white">
      <button
        className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-neutral-50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-semibold">{question}</span>
        <span className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-4 text-neutral-700 text-sm">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GenerationDemo() {
  const steps = useMemo(
    () => [
      "Analisando tema e objetivos…",
      "Buscando referências (DCNs, PubMed)…",
      "Gerando plano de aula…",
      "Montando slides…",
      "Criando exercícios e provas…",
      "Pronto para baixar ✅",
    ],
    []
  );

  const [idx, setIdx] = useState(0);
  const pct = Math.round((idx / (steps.length - 1)) * 100);

  useEffect(() => {
    const t = setInterval(() => {
      setIdx((i) => (i < steps.length - 1 ? i + 1 : 0));
    }, 1600);
    return () => clearInterval(t);
  }, [steps.length]);

  return (
    <div className="rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
      {/* Header do mock */}
      <div className="bg-[#1C1C1C] text-white px-4 py-2 text-sm flex items-center justify-between">
        <span>Geração de Aula • Cardiologia</span>
        <span className="text-neutral-400">{pct}%</span>
      </div>

      {/* Barra de progresso */}
      <div className="h-1 bg-neutral-200">
        <motion.div
          className="h-1 bg-[#FFC300]"
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>

      <div className="p-6 grid md:grid-cols-2 gap-6">
        {/* Painel de passos */}
        <div>
          <ul className="space-y-3 text-sm">
            {steps.map((s, i) => (
              <li key={i} className="flex items-center gap-2">
                <div
                  className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                    i <= idx ? "bg-[#FFC300] border-[#FFC300]" : "border-neutral-300"
                  }`}
                >
                  {i < idx ? (
                    <span className="text-[10px] font-bold">✓</span>
                  ) : i === idx ? (
                    <span className="text-[10px] font-bold">•</span>
                  ) : null}
                </div>
                <span className={i <= idx ? "text-black" : "text-neutral-500"}>{s}</span>
              </li>
            ))}
          </ul>

          <a
            href={FORM_URL}
            className="mt-6 inline-flex items-center justify-center rounded-full px-5 py-2.5 font-semibold border border-neutral-300 hover:border-neutral-800 transition-colors"
          >
            Criar aula agora
          </a>
        </div>

        {/* Slide animado */}
        <div>
          <div className="rounded-2xl border border-neutral-200 overflow-hidden">
            <div className="bg-white p-5">
              <SlideCanvas idx={idx} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SlideCanvas({ idx }) {
  // elementos aparecem progressivamente conforme idx
  return (
    <div className="space-y-4">
      {/* Título */}
      <AnimatePresence>
        {idx >= 0 && (
          <motion.div
            key="titulo"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-6 w-3/4 rounded bg-neutral-100"
          />
        )}
      </AnimatePresence>

      {/* Bullets */}
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <AnimatePresence key={i}>
            {idx >= 2 && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: i * 0.05 }}
                className="h-3 w-full rounded bg-neutral-100"
              />
            )}
          </AnimatePresence>
        ))}
      </div>

      {/* Cards de imagens/diagramas */}
      <div className="grid grid-cols-3 gap-3 pt-2">
        {[0, 1, 2].map((i) => (
          <AnimatePresence key={i}>
            {idx >= 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, delay: i * 0.06 }}
                className="h-20 rounded bg-neutral-100"
              />
            )}
          </AnimatePresence>
        ))}
      </div>

      {/* Bloco de exercícios */}
      <AnimatePresence>
        {idx >= 4 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-xl border border-neutral-200 p-4"
          >
            <div className="text-xs text-neutral-500 mb-2">Exercícios (MCQ)</div>
            <div className="space-y-2">
              <div className="h-3 w-5/6 bg-neutral-100 rounded" />
              <div className="h-3 w-11/12 bg-neutral-100 rounded" />
              <div className="h-3 w-3/4 bg-neutral-100 rounded" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Badge final */}
      <AnimatePresence>
        {idx >= 5 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-semibold"
          >
            <span>✅ Aula e slides prontos</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function UniversityTicker() {
  const universities = [
    // PR
    "UFPR (PR)", "UEM (PR)", "UEL (PR)", "PUCPR (PR)", "UniCesumar (PR)", "UNIOESTE (PR)",
    // SP
    "USP (SP)", "UNIFESP (SP)", "UNICAMP (SP)", "PUC-SP (SP)", "FMUSP (SP)", "EPM-UNIFESP (SP)",
    // RJ
    "UFRJ (RJ)", "UFF (RJ)", "UERJ (RJ)", "PUC-Rio (RJ)",
    // MG
    "UFMG (MG)", "UFJF (MG)", "PUC-MG (MG)",
    // RS
    "UFRGS (RS)", "PUCRS (RS)", "UFCSPA (RS)",
    // SC
    "UFSC (SC)", "FURB (SC)",
    // BA
    "UFBA (BA)", "UEFS (BA)",
    // PE
    "UFPE (PE)", "UPE (PE)",
    // CE
    "UFC (CE)", "UNIFOR (CE)",
    // DF
    "UnB (DF)", "UCB (DF)",
    // GO
    "UFG (GO)",
    // ES
    "UFES (ES)",
    // MT
    "UFMT (MT)",
    // MS
    "UFMS (MS)",
  ];

  // duplica a lista para loop contínuo
  const items = [...universities, ...universities];

  return (
    <div className="relative overflow-hidden">
      <motion.div
        className="flex gap-4"
        animate={{ x: [0, -1000] }}
        transition={{ ease: "linear", duration: 20, repeat: Infinity }}
      >
        {items.map((u, i) => (
          <div
            key={i}
            className="px-4 py-2 rounded-full border border-neutral-200 bg-white text-sm text-neutral-700 whitespace-nowrap shadow-sm"
          >
            {u}
          </div>
        ))}
      </motion.div>
      {/* gradientes laterais para suavizar */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent" />
    </div>
  );
}

