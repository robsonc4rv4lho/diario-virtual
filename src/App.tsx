import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { supabase } from "./supabase";
import "./style.css";

type MediaItem = { id: string; entry_id: string; media_type: "image" | "video" | "music"; url: string; title: string; sort_order?: number; storagePath?: string };
type Entry = {
  id: string;
  entry_date?: string;
  title?: string;
  body_html?: string;
  movement_index: number;
  source_order?: number;
  mediaItems?: MediaItem[];
};

const movements = [
  "Antes dos recomeços",
  "Uma vida começando de uma vez",
  "Quando as mudanças pesam",
  "Aprender a olhar para dentro",
  "Entre perdas e reconstruções",
  "O que permanece e floresce",
];

const tcc = "<article class=\"cartao-sentimento cartao-monografia\">\n<div class=\"cabecalho-cartao\">\n<h2 class=\"titulo-entrada\">Por Obrigação ou Por Prazer?</h2>\n</div>\n<div class=\"conteudo-expansivel\">\n    <div class=\"intro-card\">\n        Em 2014, durante minha trajetória no Curso Superior de Tecnologia em Gestão Desportiva e de Lazer no IFRN Campus Natal Cidade Alta, decidi investigar uma provocação central sob a orientação do Prof. Dr. Marcel Lúcio Matias Ribeiro: quando foi que a leitura deixou de ser uma descoberta leve para se tornar um dever pesado?\n    </div>\n\n    <p>Na maioria das vezes, o primeiro contato com os livros acontece na escola. É com a alfabetização que começamos a decifrar códigos e letras. Contudo, como nos lembrava Paulo Freire em <em>A importância do ato de ler</em>, a leitura do mundo antecede a leitura das palavras. Antes mesmo de interpretar os símbolos gráficos, nós já 'lemos' o ambiente ao nosso redor, nossas experiências e nossas memórias.</p>\n\n    <blockquote>\"Somente nas leituras desinteressadas é que se pode encontrar um livro que se torna o 'seu' livro.\"<cite style=\"display:block;font-size:0.85rem;margin-top:6px;color:#636e72\">— Italo Calvino, 2004</cite></blockquote>\n\n    <p>Ainda assim, o ambiente escolar frequentemente transforma esse ato em uma obrigação funcional, imposta para testar conhecimentos e cumprir programas didáticos. Essa cobrança rigorosa muitas vezes afasta os jovens do prazer genuíno de ler.</p>\n\n    <h2>1. O Lazer e as Dimensões da Leitura</h2>\n    <p>Ao analisar a leitura sob a ótica do lazer, fundamentada nas pesquisas do sociólogo Joffre Dumazedier, percebe-se que ela se encaixa no <span class=\"highlight\">interesse intelectual</span>. O lazer é compreendido como um conjunto de ocupações às quais o indivíduo entrega-se de livre vontade — seja para repousar, divertir-se ou desenvolver sua formação de maneira desinteressada.</p>\n\n    <div class=\"timeline-container\">\n        <div class=\"timeline-item\">\n            <span class=\"timeline-step\">Fase 1 • Infância</span>\n            <div class=\"timeline-title\">A Leitura do Mundo (Paulo Freire)</div>\n            <div class=\"timeline-desc\">Primeiras percepções sensoriais e emocionais do ambiente antes do domínio do código escrito.</div>\n        </div>\n        \n        <div class=\"timeline-item\">\n            <span class=\"timeline-step\">Fase 2 • Alfabetização &amp; Família</span>\n            <div class=\"timeline-title\">O Despertar pelo Afeto</div>\n            <div class=\"timeline-desc\">Influência de parentes e descoberta de sagas marcantes (ex: <em>Harry Potter</em> com incentivo da família).</div>\n        </div>\n\n        <div class=\"timeline-item\">\n            <span class=\"timeline-step\">Fase 3 • O Choque Escolar</span>\n            <div class=\"timeline-title\">A Leitura Funcional Obrigatória</div>\n            <div class=\"timeline-desc\">A imposição de relatórios e provas transforma o ato de ler em uma obrigação racional e utilitária.</div>\n        </div>\n\n        <div class=\"timeline-item\">\n            <span class=\"timeline-step\">Fase 4 • Ensino Superior no IFRN</span>\n            <div class=\"timeline-title\">Reencontro nas Brechas do Tempo</div>\n            <div class=\"timeline-desc\">Busca voluntária por ficção, e-books e literatura como refúgio em meio à rotina de estudos.</div>\n        </div>\n    </div>\n\n    <p>Maria Helena Martins divide a experiência da leitura em três níveis complementares:</p>\n    <ul>\n        <li><strong>Sensorial:</strong> A percepção física e estética do objeto livro (cheiro, textura, toque).</li>\n        <li><strong>Emocional:</strong> A empatia e a conexão direta com as histórias e personagens.</li>\n        <li><strong>Racional:</strong> A busca crítica por conceitos, diálogo e utilidade acadêmica.</li>\n    </ul>\n\n    <div class=\"comparison-grid\">\n        <div class=\"card-pleasure\">\n            <div class=\"card-title\">Leitura por Prazer</div>\n            <p style=\"font-size:0.95rem;text-indent:0;color:#2c3e50;\">Baseada nos níveis emocional e sensorial. Promove fruição, relaxamento, desenvolvimento da sensibilidade e o \"fluxo\" de bem-estar pessoal.</p>\n        </div>\n        <div class=\"card-obligation\">\n            <div class=\"card-title\">Leitura por Obrigação</div>\n            <p style=\"font-size:0.95rem;text-indent:0;color:#2c3e50;\">Restrita ao nível racional utilitário. Focada no cumprimento de tarefas, relatórios e avaliações, gerando por vezes afastamento do hábito.</p>\n        </div>\n    </div>\n\n    <h2>2. Vozes do Campo: O Hábito na Prática</h2>\n    <p>Para verificar como essas teorias se aplicavam na realidade, entrevistei estudantes dos cursos técnicos integrados de Informática e Mecatrônica do IFRN Câmpus Parnamirim. As conversas revelaram realidades fascinantes sobre o surgimento do hábito e suas barreiras.</p>\n\n    <div class=\"avatar-grid\">\n        <div class=\"avatar-card\">\n            <img src=\"https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQsKA6Vs47RmNRzelpV2BYrhmPBOpOZxK1lZTV84jDUgGzv-jE4luJ_BIK-DSWemANiwO5vA2G9pxQ-qZI\" alt=\"Capa Harry Potter\" class=\"book-cover-circle\">\n            <span class=\"avatar-tag\">Aluna 01</span>\n            <div class=\"avatar-book\">Harry Potter</div>\n            <div class=\"avatar-quote\">\"Minha tia é professora... com seis anos ela já começou a mostrar <em>Harry Potter</em> pra mim. Senti mais facilidade na escola e fui tomando gosto.\"</div>\n        </div>\n\n        <div class=\"avatar-card\">\n            <img src=\"https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcRBEGc_s7q9suemaHvNhWq_ufZddZxMTYbkw6DLzxsHXRJ9GeAr5JVXproZNRtEK6BzSev_tmjNgeVvbFo\" alt=\"Capa A Menina que Roubava Livros\" class=\"book-cover-circle\">\n            <span class=\"avatar-tag\">Aluna 06</span>\n            <div class=\"avatar-book\">A Menina que Roubava Livros</div>\n            <div class=\"avatar-quote\">\"Eu fui na Bienal e vi um livro... Eu me apaixonei... Quando você lê, você vê as coisas de outra forma.\"</div>\n        </div>\n\n        <div class=\"avatar-card\">\n            <img src=\"https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcQL9k3F2uCbqoPZStA8QQbrWOKX94xYe0L4l9TVd2Ba3rYj8nckvan-Jw0QL9G8NHPtvnqcsAqEvMJf8bs\" alt=\"Capa O Hobbit\" class=\"book-cover-circle\">\n            <span class=\"avatar-tag\">Aluno 21</span>\n            <div class=\"avatar-book\">Fantasias e Mundos</div>\n            <div class=\"avatar-quote\">\"Leitura para mim é sair desse mundo turbulento e ir para um mundo que é só meu. Construir fantasias e recriar as cenas na imaginação.\"</div>\n        </div>\n    </div>\n\n    <div class=\"student-quote\">\n        <span class=\"student-tag\">O Desafio do Acesso — Aluno 23</span>\n        \"Não leio por prazer por falta de tempo e porque não é disponível. É muito caro... só leio os que o professor passa porque é obrigado.\"\n    </div>\n\n    <h2>3. Transformação e Qualidade de Vida</h2>\n    <p>Quando a leitura ocorre nos momentos de lazer, ela impacta diretamente o estilo de vida e a construção da identidade do leitor. Como ressaltou Mihaly Csikszentmihalyi em seus estudos sobre a psicologia do envolvimento, a realização de atividades por escolha própria gera a experiência de \"fluxo\", essencial para a satisfação pessoal.</p>\n\n    <div class=\"student-quote\">\n        <span class=\"student-tag\">Amadurecimento e Empatia — Aluno 07</span>\n        \"Com alguns livros você passa a entender os sentimentos que algumas pessoas tinham. Você passa a ver o mundo de outras maneiras... Você se torna mais maduro, muito mais maduro lendo.\"\n    </div>\n\n    <h2>Considerações e Memórias</h2>\n    <p>Este trabalho mostrou que a obrigação e o prazer não precisam ser inimigos irreconciliáveis. Embora a escola desempenhe o papel essencial de introduzir o conhecimento, o verdadeiro hábito da leitura consolida-se nas brechas do tempo livre, no desinteresse produtivo do lazer e na liberdade de escolha.</p>\n    <p style=\"font-size:0.85rem;color:#636e72;text-indent:0;margin-top:20px;text-align:center;\">Publicado originalmente em 2014/2015 como Trabalho de Conclusão de Curso (TCC) no IFRN Campus Natal Cidade Alta. Orientação: Prof. Dr. Marcel Lúcio Matias Ribeiro.</p>\n</div>\n</article>";

function safeHtml(html: string) {
  const document = new DOMParser().parseFromString(html || "", "text/html");
  const allowedTags = new Set([
    "P", "BR", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI",
    "H2", "H3", "BLOCKQUOTE", "A", "SPAN", "DIV", "DETAILS", "SUMMARY", "CITE",
  ]);

  document.body.querySelectorAll("*").forEach((element) => {
    if (!allowedTags.has(element.tagName)) {
      element.replaceWith(...element.childNodes);
      return;
    }

    [...element.attributes].forEach((attribute) => {
      const isSafeLinkAttribute =
        element.tagName === "A" && ["href", "target", "rel"].includes(attribute.name);

      if (attribute.name !== "class" && !isSafeLinkAttribute) {
        element.removeAttribute(attribute.name);
      }
    });

    if (element.tagName === "A") {
      const href = element.getAttribute("href") || "";
      if (/^\s*(javascript:|data:|vbscript:)/i.test(href)) {
        element.removeAttribute("href");
      }
      element.setAttribute("rel", "noopener noreferrer");
    }
  });

  return document.body.innerHTML;
}

const emotionalColors = {
  amber: "#a98259", rose: "#a96f80", indigo: "#687da5", slate: "#77828d",
  rust: "#b4775d", plum: "#88738f", teal: "#63938d", moss: "#82916f", gold: "#c49a68",
};

const emotionalThemes = [
  { key: "tenderness", color: "rose", terms: ["carinho", "amor", "amada", "amado", "abraç", "beijo", "sorriso", "cumplicidade", "acolh", "apaixon", "sintonia", "te amo", "emocion", "meu bem", "meu amor", "olhar para helena"] },
  { key: "lightness", color: "gold", terms: ["feliz", "felicidade", "alegria", "rir", "rimos", "prazer", "leveza", "bacana", "comemorar", "festa", "celebrar", "brincar", "divert", "fantastico", "maravilh", "gostoso", "orgulho", "empolga", "satisf", "sorrimos"] },
  { key: "anxiety", color: "indigo", terms: ["ansiedade", "ansios", "medo", "pavor", "preocup", "crise", "panico", "urgencia", "apreens", "insegur", "angust", "desespero", "desorient", "gatilho", "sobrecarg", "aflito", "nervos", "pressao", "sem respirar", "assustad", "aflição"] },
  { key: "fatigue", color: "slate", terms: ["cansaço", "cansad", "exaust", "esgot", "sono", "cochil", "dor de cabeça", "dor no corpo", "adoec", "doença", "falta de ar", "indispos", "desanimo", "apatico", "sem forças", "insustentavel", "sem energia", "sem animo"] },
  { key: "friction", color: "rust", terms: ["raiva", "briga", "discuss", "estress", "rancor", "cobrança", "grito", "desentend", "conflito", "mago", "frustra", "acus", "irrit", "descontent", "hipocrisia", "xingamento", "repreend", "mal estar", "ressent", "impaci"] },
  { key: "loss", color: "plum", terms: ["separ", "fim do casamento", "divorcio", "perda", "morte", "luto", "desped", "solidão", "sozinho", "distancia", "longe", "ausencia", "descartavel", "vazio", "saudades", "falta dos meus pais", "encerrar um capitulo"] },
  { key: "rebuilding", color: "moss", terms: ["recomeç", "consegui", "avanço", "vencemos", "esperança", "retomar", "aprender", "equilibrio", "superar", "força", "construir", "processo", "caminhar", "melhora", "progresso", "tentar", "continuar", "resposta", "retorno ao trabalho", "novo emprego", "assinar os documentos", "pedalar", "obstinado", "quilometros"] },
  { key: "reflection", color: "amber", terms: ["escrever", "texto", "leitura", "livro", "reflet", "pensar", "compreend", "ideia", "pesquisa", "historia", "palavras", "organizar a cabeça", "percebi", "aprendi", "entendi", "question", "significado", "reconhecimento de si", "própria história", "propria historia"] },
  { key: "belonging", color: "teal", terms: ["meus pais", "casa dos meus pais", "em familia", "juntos", "pertenc", "acolhimento", "presença dos meus pais", "presenca dos meus pais", "avós", "avos", "vínculo", "vinculo", "companhia", "ao lado de"] },
  { key: "uncertainty", color: "indigo", terms: ["incerteza", "duvida", "nao sei", "talvez", "sem saber", "confuso", "confusao", "indefini", "nao faco ideia", "nao tenho certeza"] },
  { key: "serenity", color: "teal", terms: ["tranquilo", "tranquilidade", "paz", "serenidade", "calma", "sossego", "refugio", "respirar aliviado", "descans", "em paz"] },
  { key: "creativity", color: "amber", terms: ["criativ", "gambiarra", "bricolage", "invent", "plantas", "comedouro", "construí", "construi", "curiosidade", "descobrir", "explorar", "experiencia"] },
  { key: "autonomy", color: "moss", terms: ["por mim", "fazer o que quero", "escolhi", "liberdade", "autonomia", "independente", "decidi", "minhas escolhas", "ser feliz comigo mesmo"] },
];

const companionColor: Record<string, keyof typeof emotionalColors> = {
  tenderness: "gold", lightness: "teal", anxiety: "slate", fatigue: "indigo",
  friction: "rose", loss: "slate", rebuilding: "teal", reflection: "plum",
  belonging: "moss", uncertainty: "plum", serenity: "moss", creativity: "teal", autonomy: "gold",
};

function normalizeMemoryText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ");
}

function scoreTheme(text: string, title: string, terms: string[]): number {
  return terms.reduce((score, term) => {
    const needle = normalizeMemoryText(term);
    let from = 0;
    let count = 0;
    while ((from = text.indexOf(needle, from)) !== -1 && count < 4) {
      const before = text.slice(Math.max(0, from - 52), from);
      const negated = /(?:\bnao|\bnunca|\bsem|\bjamais|\bnem|\bdeixei de)\s+(?:[\w,;:!?-]+\s+){0,5}$/i.test(before);
      if (!negated) count++;
      from += needle.length;
    }
    const titleCount = title.split(needle).length - 1;
    return score + Math.min(count, 3) + Math.min(titleCount, 2) * 2.2;
  }, 0);
}

function toneForEntry(entry: Entry): CSSProperties {
  const title = normalizeMemoryText(entry.title || "");
  const body = normalizeMemoryText((entry.body_html || "").replace(/<[^>]*>/g, " "));
  if (body.replace(/[^a-z]/g, "").length < 45 || /este registro ainda nao tem texto|hoje o dia\.\.\./.test(body)) {
    return { "--temp-1": emotionalColors.slate, "--temp-2": emotionalColors.slate } as CSSProperties;
  }
  const ranked = emotionalThemes.map(theme => ({ ...theme, score: scoreTheme(body, title, theme.terms) }))
    .filter(theme => theme.score >= 1.6)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) return { "--temp-1": emotionalColors.slate, "--temp-2": emotionalColors.slate } as CSSProperties;
  const first = ranked[0];
  const second = ranked.find(theme => theme.key !== first.key && theme.score >= first.score * 0.42);
  return {
    "--temp-1": emotionalColors[first.color as keyof typeof emotionalColors],
    "--temp-2": second ? emotionalColors[second.color as keyof typeof emotionalColors] : emotionalColors[companionColor[first.key]],
  } as CSSProperties;
}

function EntryCard({ entry, canEdit, onEdit }: { entry: Entry; canEdit: boolean; onEdit: (entry: Entry) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`cartao-sentimento ${open ? "is-open" : ""}`} data-temp-1 style={toneForEntry(entry)}>
      <button className="card-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="data-entrada">{entry.entry_date || "Data não informada"}</span>
        <span className="titulo-entrada">{entry.title || "Registro sem título"}</span>
      </button>
      <div className="conteudo-expansivel">
        <div dangerouslySetInnerHTML={{ __html: safeHtml(entry.body_html || "") }} />
        {(entry.mediaItems ?? []).length > 0 && <div className="media-list">
          {(entry.mediaItems ?? []).filter(item => item.url).map(item => item.media_type === "image"
            ? <figure key={item.id}><a href={item.url} target="_blank" rel="noopener noreferrer"><img src={item.url} alt={item.title} loading="lazy" /></a><figcaption>{item.title}</figcaption></figure>
            : <a className="media-link" key={item.id} href={item.url} target="_blank" rel="noopener noreferrer">{item.media_type === "music" ? "♫" : "▶"} {item.title}</a>)}
        </div>}
        {canEdit && <button className="entry-edit-button" type="button" onClick={() => onEdit(entry)}>Editar esta lembrança</button>}
      </div>
    </article>
  );
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState(new Date().toLocaleDateString("pt-BR"));
  const [newMovement, setNewMovement] = useState("6");
  const [newBody, setNewBody] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [activeMovement, setActiveMovement] = useState<number | "all">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newMediaTitle, setNewMediaTitle] = useState("");
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [newMediaType, setNewMediaType] = useState<"image" | "video" | "music">("music");
  const [newPhoto, setNewPhoto] = useState<File | null>(null);
  const [quietTheme, setQuietTheme] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    supabase.from("archive_entries").select("id, entry_date, title, body_html, movement_index, source_order")
      .order("source_order", { ascending: true })
      .then(async ({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) throw queryError;
        const { data: media, error: mediaError } = await supabase.from("archive_media").select("id, entry_id, media_type, url, title, sort_order").not("entry_id", "is", null).order("sort_order", { ascending: true });
        if (mediaError) throw mediaError;
        const items = (media || []) as MediaItem[];
        setEntries((data || []).map(entry => ({ ...(entry as Entry), mediaItems: items.filter(item => item.entry_id === entry.id).map(item => item.url.startsWith("storage://") ? { ...item, storagePath: item.url.slice("storage://".length), url: "" } : item) })));
        setError("");
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Falha ao carregar o arquivo do banco.");
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!signedIn) {
      setEntries(current => current.map(entry => ({ ...entry, mediaItems: entry.mediaItems?.map(item => item.storagePath ? { ...item, url: "" } : item) })));
      return;
    }
    let active = true;
    (async () => {
      const { data } = await supabase.from("archive_media").select("id, entry_id, media_type, url, title, sort_order").not("entry_id", "is", null).order("sort_order", { ascending: true });
      if (!active || !data) return;
      const hydrated = await Promise.all((data as MediaItem[]).map(async item => {
        if (item.media_type !== "image" || !item.storagePath && !item.url.startsWith("storage://")) return item;
        const path = item.storagePath || item.url.slice("storage://".length);
        const { data: signed } = await supabase.storage.from("archive-media").createSignedUrl(path, 300);
        return { ...item, storagePath: path, url: signed?.signedUrl || "" };
      }));
      if (active) setEntries(current => current.map(entry => ({ ...entry, mediaItems: hydrated.filter(item => item.entry_id === entry.id) })));
    })();
    return () => { active = false; };
  }, [signedIn]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthMessage("Entrando…");
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    setAuthMessage(loginError ? "Não foi possível entrar. Confira e-mail e senha." : "Acesso autorizado.");
  }

  async function handleSaveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    if (Boolean(newMediaTitle.trim()) !== Boolean(newMediaUrl.trim())) { setSaveMessage("Preencha o título e o link da mídia, ou deixe os dois vazios."); return; }
    if (newPhoto && (!/^image\/(jpeg|png|webp|gif)$/.test(newPhoto.type) || newPhoto.size > 12_000_000)) { setSaveMessage("Escolha uma imagem JPG, PNG, WebP ou GIF de até 12 MB."); return; }
    setSaveMessage("Salvando…");
    const bodyHtml = newBody.trim().split(/\r?\n\s*\r?\n/).map(paragraph =>
      `<p>${paragraph.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>")}</p>`
    ).join("");
    const values = { entry_date: newDate.trim(), title: newTitle.trim(), body_html: bodyHtml, movement_index: Number(newMovement) };
    const result = editingId
      ? await supabase.from("archive_entries").update(values).eq("id", editingId).select("id, entry_date, title, body_html, movement_index, source_order").single()
      : await supabase.from("archive_entries").insert({ ...values, id: crypto.randomUUID(), source_order: Math.max(0, ...entries.map(entry => entry.source_order ?? 0)) + 1 }).select("id, entry_date, title, body_html, movement_index, source_order").single();
    if (result.error || !result.data) {
      setSaveMessage("Não foi possível salvar. " + (result.error?.message || "Registro não encontrado."));
      return;
    }
    const previous = entries.find(entry => entry.id === result.data.id);
    const saved: Entry = { ...(result.data as Entry), mediaItems: previous?.mediaItems ?? [] };
    if (newMediaTitle.trim() && newMediaUrl.trim()) {
      try {
        const parsed = new URL(newMediaUrl.trim());
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Use um link iniciado por https:// ou http://.");
        const { data: media, error: mediaError } = await supabase.from("archive_media").insert({ entry_id: saved.id, media_type: newMediaType, url: parsed.href, title: newMediaTitle.trim(), sort_order: saved.mediaItems!.length }).select("id, entry_id, media_type, url, title, sort_order").single();
        if (mediaError) throw mediaError;
        saved.mediaItems = [...saved.mediaItems!, media as MediaItem];
        setNewMediaTitle(""); setNewMediaUrl("");
      } catch (reason) {
        setEntries(current => current.some(entry => entry.id === saved.id) ? current.map(entry => entry.id === saved.id ? saved : entry) : [...current, saved]);
        setEditingId(saved.id);
        setShowEditor(true);
        setSaveMessage("Texto salvo, mas a mídia não foi associada: " + (reason instanceof Error ? reason.message : "erro desconhecido") + " Corrija o link e tente novamente.");
        return;
      }
    }
    if (newPhoto) {
      let storagePath = "";
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData.session) throw new Error("Entre novamente para enviar fotografias.");
        const safeName = newPhoto.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        storagePath = `${sessionData.session.user.id}/${saved.id}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from("archive-media").upload(storagePath, newPhoto, { contentType: newPhoto.type });
        if (uploadError) throw uploadError;
        const { data: media, error: mediaError } = await supabase.from("archive_media").insert({ entry_id: saved.id, media_type: "image", url: `storage://${storagePath}`, title: newPhoto.name, sort_order: saved.mediaItems!.length }).select("id, entry_id, media_type, url, title, sort_order").single();
        if (mediaError) { await supabase.storage.from("archive-media").remove([storagePath]); throw mediaError; }
        const { data: signed } = await supabase.storage.from("archive-media").createSignedUrl(storagePath, 300);
        saved.mediaItems = [...saved.mediaItems!, { ...(media as MediaItem), storagePath, url: signed?.signedUrl || "" }];
      } catch (reason) {
        setEntries(current => current.some(entry => entry.id === saved.id) ? current.map(entry => entry.id === saved.id ? saved : entry) : [...current, saved]);
        setEditingId(saved.id); setShowEditor(true);
        setSaveMessage("Texto salvo, mas a fotografia não foi associada: " + (reason instanceof Error ? reason.message : "erro desconhecido") + " Tente novamente.");
        return;
      }
    }
    setEntries(current => current.some(entry => entry.id === saved.id) ? current.map(entry => entry.id === saved.id ? saved : entry) : [...current, saved].sort((a, b) => (a.source_order ?? 0) - (b.source_order ?? 0)));
    setNewTitle(""); setNewBody(""); setNewMediaTitle(""); setNewMediaUrl(""); setNewPhoto(null); setEditingId(null); setShowEditor(false);
    setSaveMessage(editingId ? "Lembrança atualizada." : "Texto salvo no arquivo.");
  }

  function startEditing(entry: Entry) {
    setEditingId(entry.id);
    setNewTitle(entry.title || "");
    setNewDate(entry.entry_date || "");
    setNewMovement(String(entry.movement_index));
    setNewBody(new DOMParser().parseFromString(entry.body_html || "", "text/html").body.innerText);
    setNewMediaTitle(""); setNewMediaUrl(""); setNewPhoto(null); setSaveMessage(""); setShowEditor(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setAuthMessage("Você saiu da área de edição.");
  }

  const filteredEntries = useMemo(() => {
    const normalize = (value: string) => value.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();
    const term = normalize(search.trim());
    return entries.filter(entry => (activeMovement === "all" || entry.movement_index === activeMovement) && (!term || normalize([entry.entry_date, entry.title, entry.body_html].join(" ")).includes(term)));
  }, [entries, search, activeMovement]);

  useEffect(() => { document.documentElement.dataset.theme = quietTheme ? "quiet" : "emotional"; }, [quietTheme]);

  return (
    <>
      <div className="fundo-abstrato" aria-hidden="true">
        <span className="forma linha l1" /><span className="forma linha l2" />
        <span className="forma linha l3" /><span className="forma linha l4" />
        <span className="forma circulo c1" /><span className="forma circulo c2" />
        <span className="forma circulo c3" /><span className="forma circulo c4" />
        <span className="forma ring r1" /><span className="forma ring r2" />
        <span className="forma ring r3" /><span className="forma bloco b1" />
        <span className="forma bloco b2" /><span className="forma ponto p1" />
        <span className="forma ponto p2" /><span className="forma ponto p3" />
        <span className="forma ponto p4" />
      </div>

      <header>
        <h1>Histórias, Passos e Recomeços</h1>
        <p className="subtitulo-arquivo">Um lugar para voltar, lembrar e continuar</p>
        <div className="manifesto">
          "O diário não é um registo de dor, é um testamento de que continuaste a caminhar,
          a aprender e a encontrar a luz e a leveza pelo caminho."
        </div>
        <button className="theme-toggle" type="button" onClick={() => setQuietTheme(value => !value)}>{quietTheme ? "Ativar cores emocionais" : "Usar visual discreto"}</button>
      </header>

      <div className="owner-access">
        {signedIn ? (
          <div><span>Sessão do proprietário ativa</span><button type="button" onClick={handleLogout}>Sair</button></div>
        ) : (
          <form onSubmit={handleLogin}>
            <label htmlFor="owner-email">Acesso do proprietário</label>
            <input id="owner-email" type="email" placeholder="Seu e-mail" value={email} onChange={e => setEmail(e.target.value)} required />
            <input type="password" placeholder="Senha do Supabase" value={password} onChange={e => setPassword(e.target.value)} required />
            <button type="submit">Entrar</button>
          </form>
        )}
        {authMessage && <small role="status">{authMessage}</small>}
      </div>

      {signedIn && (
        <section className="editor-area">
          <button className="editor-toggle" type="button" onClick={() => setShowEditor(value => !value)}>
            {showEditor ? "Fechar editor" : "+ Escrever novo texto"}
          </button>
          {showEditor && (
            <form className="entry-editor" onSubmit={handleSaveEntry}>
              <h2>{editingId ? "Editar lembrança" : "Novo registro"}</h2>
              <label htmlFor="new-entry-title">Título</label>
              <input id="new-entry-title" value={newTitle} onChange={e => setNewTitle(e.target.value)} required />
              <div className="editor-fields">
                <div><label htmlFor="new-entry-date">Data</label><input id="new-entry-date" value={newDate} onChange={e => setNewDate(e.target.value)} required /></div>
                <div><label htmlFor="new-entry-movement">Movimento</label>
                  <select id="new-entry-movement" value={newMovement} onChange={e => setNewMovement(e.target.value)}>
                    {movements.map((movement, i) => <option key={movement} value={i + 1}>{String(i + 1).padStart(2, "0")} — {movement}</option>)}
                  </select>
                </div>
              </div>
              <label htmlFor="new-entry-body">Seu texto</label>
              <textarea id="new-entry-body" rows={12} value={newBody} onChange={e => setNewBody(e.target.value)} placeholder="Escreva aqui. Separe os parágrafos com uma linha em branco." required />
              <div className="media-editor"><strong>Associar uma mídia (opcional)</strong><label htmlFor="media-kind">Tipo</label><select id="media-kind" value={newMediaType} onChange={e => setNewMediaType(e.target.value as "image" | "video" | "music")}><option value="image">Fotografia / imagem por link</option><option value="video">Vídeo</option><option value="music">Música</option></select><label htmlFor="media-title">Título da mídia</label><input id="media-title" value={newMediaTitle} onChange={e => setNewMediaTitle(e.target.value)} placeholder="Nome da foto, vídeo ou música" /><label htmlFor="media-url">Link da mídia (música, vídeo ou imagem)</label><input id="media-url" type="url" value={newMediaUrl} onChange={e => setNewMediaUrl(e.target.value)} placeholder="https://…" /><label htmlFor="media-photo">Ou enviar uma fotografia privada</label><input id="media-photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e => setNewPhoto(e.target.files?.[0] ?? null)} /><small>Fotografias enviadas ficam privadas e só aparecem para o proprietário.</small></div>
              <button type="submit">{editingId ? "Salvar alterações" : "Salvar no arquivo"}</button>
              {editingId && <button type="button" className="editor-cancel" onClick={() => { setEditingId(null); setNewTitle(""); setNewBody(""); setShowEditor(false); }}>Cancelar edição</button>}
              {saveMessage && <small role="status">{saveMessage}</small>}
            </form>
          )}
        </section>
      )}

      <nav className="movement-nav" aria-label="Filtrar por movimento">
        <button type="button" className={activeMovement === "all" ? "active" : ""} onClick={() => setActiveMovement("all")}>Todos os movimentos</button>
        {movements.map((movement, index) => <button type="button" key={movement} className={activeMovement === index + 1 ? "active" : ""} onClick={() => setActiveMovement(index + 1)}>{String(index + 1).padStart(2, "0")} · {movement}</button>)}
      </nav>

      <div className="archive-tools">
        <label htmlFor="archive-search">Buscar no arquivo</label>
        <input
          id="archive-search"
          type="search"
          placeholder="Título, data ou palavra da lembrança"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          autoComplete="off"
        />
      </div>

      <div className={error ? "archive-status archive-error" : "archive-status"} role="status" aria-live="polite">
        {error || (entries.length
          ? `${filteredEntries.length} de ${entries.length} registros no arquivo, além do TCC.`
          : "Abrindo o arquivo histórico…")}
      </div>

      <div className="container-diario">
        {movements.map((movement, index) => {
          const movementEntries = filteredEntries.filter(
            (entry) => entry.movement_index === index + 1,
          );

          return (
            <section className="movimento" key={movement} hidden={!movementEntries.length}>
              <header className="movimento-cabecalho">
                <span className="movimento-numero">
                  MOVIMENTO {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="movimento-titulo">{movement}</h2>
              </header>

              <div className="movimento-cards">
                {index === 0 && (
                  <div
                    className="tcc-slot"
                    dangerouslySetInnerHTML={{ __html: tcc }}
                  />
                )}
                {movementEntries.map((entry) => (
                  <EntryCard key={entry.id} entry={entry} canEdit={signedIn} onEdit={startEditing} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
