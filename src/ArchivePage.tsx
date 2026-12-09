import React, { useEffect, useMemo, useState } from "react";
import { getEntries, postEntry, postEntryMedia, postEntryPhotoPresign, postEntryPhotoAttach } from "./archive-api";
import styles from "./_index.module.css";

type MediaItem = { title: string; url?: string; filename?: string; kind: "youtube" | "spotify" | "photo" };
type Entry = { id: string; date: string; title: string; movement: number; excerpt: string; body: string; special?: boolean; mediaItems?: MediaItem[] };

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "outline" | "default" };
function Button({ variant = "default", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`archive-control-button ${variant === "outline" ? "is-outline" : ""} ${className}`} {...props} />;
}
function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`archive-control-input ${props.className ?? ""}`} />;
}
function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`archive-control-input archive-control-textarea ${props.className ?? ""}`} />;
}

const movements = [
  "Antes dos recomeços",
  "Uma vida começando de uma vez",
  "Quando as mudanças pesam",
  "Aprender a olhar para dentro",
  "Entre perdas e reconstruções",
  "O que permanece e floresce",
];

// A paleta nasce do texto integral de cada memória, nunca da sua posição.
// É uma direção de arte, não uma leitura clínica. O TCC fica completamente fora dela.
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

function memoryToneStyle(entry: Entry): React.CSSProperties {
  if (entry.special) return {};
  const title = normalizeMemoryText(entry.title);
  const body = normalizeMemoryText(entry.body.replace(/<[^>]*>/g, " "));
  if (body.replace(/[^a-z]/g, "").length < 45 || /este registro ainda nao tem texto|hoje o dia\.\.\./.test(body)) {
    return { "--memory-a": emotionalColors.slate, "--memory-b": emotionalColors.slate } as React.CSSProperties;
  }

  const ranked = emotionalThemes.map((theme) => ({
    ...theme,
    score: scoreTheme(body, title, theme.terms),
  })).filter((theme) => theme.score >= 1.6).sort((a, b) => b.score - a.score);

  if (!ranked.length) {
    return { "--memory-a": emotionalColors.slate, "--memory-b": emotionalColors.slate } as React.CSSProperties;
  }

  const first = ranked[0];
  const second = ranked.find((theme) => theme.key !== first.key && theme.score >= first.score * 0.42);
  const colorA = emotionalColors[first.color as keyof typeof emotionalColors];
  const colorB = second
    ? emotionalColors[second.color as keyof typeof emotionalColors]
    : emotionalColors[companionColor[first.key]];
  return { "--memory-a": colorA, "--memory-b": colorB } as React.CSSProperties;
}

const initialEntries: Entry[] = [
  { id: "r1", date: "2014 · Trabalho de conclusão de curso", title: "Por Obrigação ou Por Prazer?", movement: 0, special: true, excerpt: "Um trabalho que aproximava dois assuntos que nem sempre aparecem juntos: leitura e lazer.", body: "Em 2014, enquanto concluía o Curso Superior de Tecnologia em Gestão Desportiva e de Lazer no IFRN Campus Natal Cidade Alta, apresentei um trabalho que aproximava dois assuntos que nem sempre aparecem juntos: leitura e lazer. O título era uma pergunta direta — “Por obrigação ou por prazer? O hábito de ler como forma de lazer”. Sob a orientação do Prof. Dr. Marcel Lúcio Matias Ribeiro, procurei compreender como a leitura escolhida livremente podia participar da vida dos jovens e da construção da qualidade de vida." },
  { id: "r2", date: "outubro de 2019", title: "O Princípio e a Primeira Saída de Casa", movement: 1, excerpt: "Eu saí da casa dos meus pais para começar uma nova vida. Casei, e Helena já estava a caminho.", body: "Não tenho medo de dizer que o ano de 2020 foi um ano conturbado para todo mundo, não só com o que veio acontecer em meados de 16 de março com o lance da pandemia e quarentenas, mas com tudo que veio acontecendo e ganhando forma no ano anterior também. Em outubro do ano anterior eu saí da casa dos meus pais para começar uma nova vida com a mulher com quem escolhi me casar. Eu estava me casando, saindo da casa dos meus pais e ia ser pai, tudo de uma vez." },
  { id: "r3", date: "01 de março de 2020", title: "O Nascimento de Helena", movement: 1, excerpt: "Domingo, dia 1º de março às 20h59 ficará marcado para mim.", body: "Com a casa adquirida e parte dos móveis conquistados com suor e crises de ansiedade, veio a chegada da minha filha. Ela estava prevista para o final de semana de carnaval, mas ela não quis vir. Domingo, dia 1º de março às 20h59 ficará marcado para mim." },
  { id: "r4", date: "2019–2020 · texto de abertura do documento", title: "O princípio: mudanças que chegaram juntas", movement: 2, excerpt: "Casamento, uma casa, a chegada de Helena e um mundo que mudava de repente.", body: "Não tenho medo de dizer que o ano de 2020 foi um ano conturbado para todo mundo, mas muita coisa já vinha acontecendo e ganhando forma no ano anterior. Eu estava me casando, saindo da casa dos meus pais e ia ser pai, tudo de uma vez." },
  { id: "r35", date: "Terça-feira · 01 de dezembro de 2020", title: "01 de dezembro de 2020", movement: 3, excerpt: "Uma lembrança sobre julgamentos, cobranças e a tentativa de encontrar espaço para si.", body: "Deve existir uma meia dúzia de coisas que jogam pra baixo na velocidade da luz, uma delas é questionar meu modo de vida. Às vezes, escrever ajuda a organizar o que parece não caber dentro da cabeça." },
  { id: "r56", date: "Terça-feira · 08 de junho de 2021", title: "08 de junho de 2021", movement: 4, excerpt: "Queria começar meu texto dizendo que sei exatamente como estou me sentindo, mas se definisse algum sentimento eu estaria mentindo pra mim mesmo.", body: "Queria começar meu texto dizendo que sei exatamente como estou me sentindo, mas se definisse algum sentimento eu estaria mentindo pra mim mesmo. Estar confuso não é um sentimento válido, é?" },
  { id: "r86", date: "15 de abril de 2024", title: "Quiero darte un beso, perder contigo mi tiempo", movement: 5, excerpt: "Trechos de uma música em espanhol e a vontade de transformar palavras em vivências corriqueiras.", body: "Trechos de uma música em espanhol, que consegui captar/traduzir algumas palavras e, poxa, como eu queria poder fazer com que esses trechos se tornassem vivências corriqueiras. Talvez, repito, talvez já tenha cativado um pouquinho..." },
  { id: "r87", date: "01 de agosto de 2026", title: "A dor de ficar longe e a busca pelo equilíbrio", movement: 5, excerpt: "Uma apresentação de quem sou hoje e de coisas que ainda estou tentando compreender.", body: "Deixa eu me apresentar direito, eu sou Robson, tenho 35 anos e trabalho como auxiliar administrativo num escritório de leilões. Da outra vez que eu vim aqui eu estava tão sobrecarregado, tão emocionalmente abalado que há algumas coisas que acho que não consegui explicar o que que tava acontecendo." },
  { id: "r88", date: "05 de setembro de 2026", title: "Memórias do início de setembro", movement: 5, excerpt: "Este registro ainda não tem texto.", body: "Este registro ainda não tem texto." },
];

export default function HomePage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Entry | null>(null);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [body, setBody] = useState("");
  const [newMediaTitle, setNewMediaTitle] = useState("");
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [savingEntry, setSavingEntry] = useState(false);
  const [activeMovement, setActiveMovement] = useState<number | "all">("all");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [savingMedia, setSavingMedia] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    let active = true;
    getEntries().then(({ entries: saved }) => {
      if (!active) return;
      setEntries(saved.map((entry) => ({ id: entry.id, date: entry.entryDate, title: entry.title, movement: entry.movementIndex, excerpt: entry.excerpt, body: entry.bodyHtml, special: entry.isSpecial, mediaItems: Array.isArray(entry.mediaItems) ? entry.mediaItems as MediaItem[] : [] })));
      setLoadError("");
    }).catch((error) => {
      if (active) setLoadError(error instanceof Error ? error.message : "Não foi possível abrir o arquivo.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => entries.filter((entry) => {
    const haystack = `${entry.title} ${entry.date} ${entry.excerpt} ${entry.body}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const needle = query.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return (!needle || haystack.includes(needle)) && (activeMovement === "all" || entry.movement === activeMovement);
  }), [entries, query, activeMovement]);

  async function saveEntry() {
    if (!title.trim() || !body.trim() || savingEntry) return;
    if (Boolean(newMediaTitle.trim()) !== Boolean(newMediaUrl.trim())) {
      setLoadError("Preencha o título e o link da trilha, ou deixe os dois campos vazios.");
      return;
    }
    setSavingEntry(true);
    setLoadError("");
    let created: Entry | null = null;
    try {
      const saved = await postEntry({ entryDate: new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR"), title: title.trim(), bodyHtml: body.trim(), excerpt: body.trim().slice(0, 220), movementIndex: 5 });
      created = { id: saved.entry.id, title: saved.entry.title, date: saved.entry.entryDate, movement: saved.entry.movementIndex, excerpt: saved.entry.excerpt, body: saved.entry.bodyHtml, mediaItems: [] };
      setEntries((current) => [created!, ...current]);
      if (newMediaTitle.trim() && newMediaUrl.trim()) {
        const result = await postEntryMedia({ entryId: created.id, title: newMediaTitle.trim(), url: newMediaUrl.trim() });
        created.mediaItems = result.mediaItems;
      }
      for (const photo of newPhotos) {
        const result = await uploadPhotoForEntry(created.id, photo);
        created.mediaItems = result;
      }
      const { entries: refreshed } = await getEntries();
      const complete = refreshed.find((entry) => entry.id === created!.id);
      const next = complete ? { ...created, mediaItems: Array.isArray(complete.mediaItems) ? complete.mediaItems as MediaItem[] : [] } : created;
      setEntries((current) => current.map((entry) => entry.id === next.id ? next : entry));
      setCreating(false); setTitle(""); setBody(""); setNewMediaTitle(""); setNewMediaUrl(""); setNewPhotos([]); setActiveMovement("all"); setQuery(""); setSelected(next);
    } catch (error) {
      if (created) {
        setEntries((current) => current.map((entry) => entry.id === created!.id ? created! : entry));
        setSelected(created);
        setCreating(false);
        setTitle(""); setBody(""); setNewMediaTitle(""); setNewMediaUrl(""); setNewPhotos([]);
        setLoadError(`A memória foi salva, mas uma das mídias não pôde ser associada. Você pode tentar novamente em “Imagens e Trilhas”. ${error instanceof Error ? error.message : ""}`);
      } else setLoadError(error instanceof Error ? error.message : "Não foi possível guardar a lembrança.");
    } finally { setSavingEntry(false); }
  }

  async function saveMedia() {
    if (!selected || !mediaTitle.trim() || !mediaUrl.trim() || savingMedia) return;
    setSavingMedia(true);
    try {
      const result = await postEntryMedia({ entryId: selected.id, title: mediaTitle.trim(), url: mediaUrl.trim() });
      const updated = { ...selected, mediaItems: result.mediaItems };
      setSelected(updated);
      setEntries((current) => current.map((entry) => entry.id === updated.id ? updated : entry));
      setMediaTitle(""); setMediaUrl(""); setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Não foi possível guardar esta trilha.");
    } finally { setSavingMedia(false); }
  }

  async function uploadPhotoForEntry(entryId: string, file: File): Promise<MediaItem[]> {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 12_000_000) {
      throw new Error("Escolha imagens JPG, PNG, WebP ou GIF de até 12 MB cada.");
    }
    const prepared = await postEntryPhotoPresign({ entryId, filename: file.name, contentType: file.type, sizeBytes: file.size });
    const transfer = await fetch(prepared.presignedUrl, { method: "PUT", headers: prepared.headers, body: file });
    if (!transfer.ok) throw new Error("O envio da imagem não foi concluído. Tente novamente.");
    const attached = await postEntryPhotoAttach({ entryId, filename: prepared.filename, title: file.name.replace(/\.[^.]+$/, "") || "Fotografia" });
    return attached.mediaItems;
  }

  async function uploadPhoto(file?: File) {
    if (!selected || !file || uploadingPhoto) return;
    setUploadingPhoto(true); setLoadError("");
    try {
      await uploadPhotoForEntry(selected.id, file);
      const { entries: saved } = await getEntries();
      const fresh = saved.find((entry) => entry.id === selected.id);
      if (fresh) {
        const updated: Entry = { ...selected, mediaItems: Array.isArray(fresh.mediaItems) ? fresh.mediaItems as MediaItem[] : [] };
        setSelected(updated); setEntries((current) => current.map((entry) => entry.id === updated.id ? updated : entry));
      }
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Não foi possível guardar a fotografia.");
    } finally { setUploadingPhoto(false); }
  }

  return <main className={styles.page}>
    <div className={styles.grain} aria-hidden="true" />
    <header className={styles.header}>
      <div className={styles.topline}><span className={styles.eyebrow}>ARQUIVO PESSOAL · 2014—2026</span><span className={styles.liveMark}><i /> EM MOVIMENTO</span></div>
      <p className={styles.preTitle}>Um lugar para voltar, lembrar e continuar.</p>
      <h1>Histórias, Passos<br/><em>e Recomeços.</em></h1>
      <p className={styles.manifesto}>O diário não é um registo de dor, é um testamento de que continuaste a caminhar, a aprender e a encontrar a luz e a leveza pelo caminho.</p>
      <p className={styles.intro}>Um arquivo de quem fui, do que vivi e de tudo o que ainda estou aprendendo a ser. Algumas lembranças chegam inteiras; outras, aos poucos. Todas têm lugar.</p>
      <div className={styles.headerFoot}><span>MEMÓRIA EM CONSTRUÇÃO</span><span>01 — ∞</span></div>
    </header>

    <section className={styles.atmosphere} aria-label="Imagens do arquivo">
      <figure><img src="/_cdn/static/a51af66c-bcd7-490e-92e5-8113964fdd9d.png" alt="Luz de fim de tarde atravessando uma janela"/><figcaption>o que a luz alcança</figcaption></figure>
      <figure><img src="/_cdn/static/8d5ab101-33b7-40ed-a66d-7e8a2bfe62c9.png" alt="Caminho entre a vegetação ao entardecer"/><figcaption>o caminho que continua</figcaption></figure>
      <figure><img src="/_cdn/static/025c37a3-208a-4f5e-8e7c-d5bb61c80a21.png" alt="Caderno aberto sob uma luz quente"/><figcaption>o que merece permanecer</figcaption></figure>
    </section>

    <section className={styles.tools} aria-label="Explorar o diário">
      <div className={styles.searchWrap}><span aria-hidden="true">⌕</span><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Procurar uma lembrança, uma palavra, uma data…" aria-label="Buscar no diário" /></div>
      <Button onClick={() => setCreating(true)} className={styles.addButton}>＋ <span>Acrescentar memória</span></Button>
    </section>

    <nav className={styles.movementNav} aria-label="Movimentos do diário">
      <button className={activeMovement === "all" ? styles.activeMovement : ""} onClick={() => setActiveMovement("all")}>Tudo <small>{entries.length}</small></button>
      {movements.map((movement, index) => <button key={movement} className={activeMovement === index ? styles.activeMovement : ""} onClick={() => setActiveMovement(index)}><span>0{index + 1}</span>{movement}</button>)}
    </nav>

    <section className={styles.archive}>
      <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>CADERNO ABERTO</span><h2>{activeMovement === "all" ? "O fio da memória" : movements[activeMovement]}</h2></div><span className={styles.count}>{filtered.length.toString().padStart(2, "0")} REGISTROS</span></div>
      <div className={styles.cards}>
        {filtered.map((entry) => <article key={entry.id} style={entry.special ? undefined : memoryToneStyle(entry)} className={`${styles.memoryCard} ${entry.special ? styles.thesisCard : ""}`}>
          <button className={styles.cardOpen} onClick={() => setSelected(entry)} aria-label={`Abrir ${entry.title}`}>
            <div className={styles.cardMeta}><span>{entry.date}</span>{entry.special && <span className={styles.archiveMark}>PEÇA DE ARQUIVO</span>}</div>
            <h3>{entry.title}</h3><p>{entry.excerpt}</p><span className={styles.readMore}>LER MEMÓRIA <b>↗</b></span>
          </button>
        </article>)}
        {loading && <div className={styles.empty}><span>◌</span><h3>Preparando o arquivo.</h3><p>Estamos abrindo suas lembranças guardadas.</p></div>}
        {!loading && entries.length === 0 && !loadError && <div className={styles.empty}><span>✧</span><h3>O arquivo está pronto para receber novas lembranças.</h3><p>Assim que os registros históricos forem transferidos, eles aparecerão aqui. Você também pode começar um novo capítulo.</p><Button onClick={() => setCreating(true)}>Acrescentar primeira memória</Button></div>}
        {!loading && loadError && <div className={styles.empty}><span>!</span><h3>O arquivo não abriu como esperado.</h3><p>{loadError}</p></div>}
        {!loading && entries.length > 0 && filtered.length === 0 && <div className={styles.empty}><span>⌕</span><h3>Nenhuma lembrança encontrada.</h3><p>Tente outra palavra ou percorra os movimentos do diário.</p></div>}
      </div>
    </section>

    <footer className={styles.footer}><span>HISTÓRIAS, PASSOS E RECOMEÇOS</span><span>O arquivo continua.</span></footer>

    {(selected || creating) && <div className={styles.overlay} role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) { setSelected(null); setCreating(false); } }}>
      <section style={selected && !selected.special ? memoryToneStyle(selected) : undefined} className={`${styles.dialog} ${selected?.special ? styles.thesisDialog : ""}`} role="dialog" aria-modal="true" aria-label={creating ? "Acrescentar memória" : selected?.title}>
        <div className={styles.dialogTop}><span className={styles.eyebrow}>{creating ? "UM NOVO CAPÍTULO" : selected?.date}</span><button className={styles.close} onClick={() => { setSelected(null); setCreating(false); }} aria-label="Fechar">×</button></div>
        {creating ? <><h2>O que merece<br/><em>ficar guardado?</em></h2><label className={styles.fieldLabel}>Título da lembrança</label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Dê um nome a este momento"/><label className={styles.fieldLabel}>Quando aconteceu?</label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)}/><label className={styles.fieldLabel}>A lembrança, do seu jeito</label><Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Escreva sem pressa…" rows={8}/><section className={styles.newMedia}><span className={styles.eyebrow}>COMPLEMENTOS DESTA MEMÓRIA</span><p>Se quiser, já associe fotografias e uma trilha sonora ou vídeo. Tudo será guardado junto com este novo capítulo.</p><label className={styles.fieldLabel}>Fotografias</label><label className={styles.photoUpload}>＋ Escolher fotografias<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(event) => setNewPhotos(Array.from(event.target.files ?? []))}/></label>{newPhotos.length > 0 && <p className={styles.selectedFiles}>{newPhotos.length} fotografia(s) selecionada(s): {newPhotos.map((file) => file.name).join(", ")}</p>}<label className={styles.fieldLabel}>Título da trilha</label><Input value={newMediaTitle} onChange={(e) => setNewMediaTitle(e.target.value)} placeholder="Nome da música, vídeo ou álbum"/><label className={styles.fieldLabel}>Link do YouTube ou Spotify</label><Input value={newMediaUrl} onChange={(e) => setNewMediaUrl(e.target.value)} placeholder="https://…"/><small className={styles.mediaHint}>Os dois campos da trilha são opcionais, mas devem ser preenchidos juntos. As fotos aceitam JPG, PNG, WebP ou GIF de até 12 MB cada.</small></section>{loadError && <p className={styles.notice}>{loadError}</p>}<div className={styles.dialogActions}><Button variant="outline" onClick={() => setCreating(false)} disabled={savingEntry}>Voltar</Button><Button onClick={saveEntry} disabled={!title.trim() || !body.trim() || savingEntry || (Boolean(newMediaTitle.trim()) !== Boolean(newMediaUrl.trim()))}>{savingEntry ? "Guardando memória e mídias…" : "Guardar memória"}</Button></div><p className={styles.notice}>A memória e os complementos serão guardados no arquivo privado da sua conta.</p></> : selected && <><h2>{selected.title}</h2><div className={styles.entryBody} dangerouslySetInnerHTML={{ __html: selected.body }} /><section className={styles.marginNote}><span className={styles.eyebrow}>MARGEM DA MEMÓRIA</span><h3>O fio que permanece</h3><p>Que parte desta lembrança ainda acompanha a pessoa que você é hoje?</p><h3>Uma pergunta para o futuro</h3><p>O que você gostaria de lembrar quando voltar a este capítulo daqui a alguns anos?</p></section><section className={styles.soundtrack}><span className={styles.eyebrow}>IMAGENS E TRILHAS</span><p>Guarde fotografias pessoais de forma privada e associe músicas ou vídeos a este capítulo.</p><div className={styles.photoGrid}>{(selected.mediaItems ?? []).filter((item) => item.kind === "photo" && item.url).map((item) => <figure key={item.filename}><img src={item.url} alt={item.title}/><figcaption>{item.title}</figcaption></figure>)}</div><label className={styles.photoUpload}>{uploadingPhoto ? "Enviando fotografia…" : "＋ Adicionar fotografia privada"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploadingPhoto} onChange={(event) => { void uploadPhoto(event.target.files?.[0]); event.currentTarget.value = ""; }}/></label>{(selected.mediaItems ?? []).filter((item) => item.kind !== "photo").map((item) => <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer" className={styles.mediaLink}><span>{item.kind === "spotify" ? "♫" : "▶"}</span><span><strong>{item.title}</strong><small>{item.kind === "spotify" ? "Abrir no Spotify" : "Assistir no YouTube"}</small></span><b>↗</b></a>)}<label className={styles.fieldLabel}>Título da trilha</label><Input value={mediaTitle} onChange={(e) => setMediaTitle(e.target.value)} placeholder="Nome da música, vídeo ou álbum"/><label className={styles.fieldLabel}>Link do YouTube ou Spotify</label><Input value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="https://…"/><Button onClick={saveMedia} disabled={!mediaTitle.trim() || !mediaUrl.trim() || savingMedia}>{savingMedia ? "Guardando…" : "Associar à lembrança"}</Button></section>{loadError && <p className={styles.notice}>{loadError}</p>}<div className={styles.dialogActions}><Button variant="outline" onClick={() => setSelected(null)}>Fechar lembrança</Button></div></>}
      </section>
    </div>}
  </main>;
}