from __future__ import annotations

import re
from pathlib import Path
from textwrap import wrap

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'documentacao' / 'fontes-convertidas'
OUT = ROOT / 'documentacao' / 'entregaveis'
DIAGRAMS = ROOT / 'documentacao' / 'diagramas'
OUT.mkdir(parents=True, exist_ok=True)
DIAGRAMS.mkdir(parents=True, exist_ok=True)

NAVY = '#123B57'
TEAL = '#0F766E'
BLUE = '#DCEFF7'
LIGHT = '#F7FAFC'
DARK = '#1F2937'
GRAY = '#64748B'
WHITE = '#FFFFFF'
FONT = 'C:/Windows/Fonts/arial.ttf'
FONT_BOLD = 'C:/Windows/Fonts/arialbd.ttf'

def font(size: int, bold: bool = False):
    return ImageFont.truetype(FONT_BOLD if bold else FONT, size)

def wrapped(draw, xy, text, width, fnt, fill=DARK, spacing=8, anchor='la', align='left'):
    avg = max(1, int(width / max(1, draw.textlength('M', font=fnt))))
    lines = []
    for paragraph in str(text).split('\n'):
        lines.extend(wrap(paragraph, width=avg) or [''])
    draw.multiline_text(xy, '\n'.join(lines), font=fnt, fill=fill, spacing=spacing, anchor=anchor, align=align)

def arrow(draw, start, end, fill=NAVY, width=4):
    draw.line([start, end], fill=fill, width=width)
    x1, y1 = start; x2, y2 = end
    if abs(x2-x1) >= abs(y2-y1):
        s = 1 if x2 >= x1 else -1
        pts = [(x2, y2), (x2-16*s, y2-9), (x2-16*s, y2+9)]
    else:
        s = 1 if y2 >= y1 else -1
        pts = [(x2, y2), (x2-9, y2-16*s), (x2+9, y2-16*s)]
    draw.polygon(pts, fill=fill)

def box(draw, rect, text, fill=WHITE, outline=TEAL, radius=18, text_size=30):
    draw.rounded_rectangle(rect, radius=radius, fill=fill, outline=outline, width=4)
    x1, y1, x2, y2 = rect
    wrapped(draw, ((x1+x2)//2, (y1+y2)//2), text, x2-x1-30, font(text_size, True), anchor='mm', align='center')

def save_activity(filename, title, steps):
    img = Image.new('RGB', (1600, 1200), LIGHT)
    d = ImageDraw.Draw(img)
    d.text((800, 55), title, font=font(44, True), fill=NAVY, anchor='mm')
    d.rounded_rectangle((390, 105, 1210, 1150), radius=24, fill=WHITE, outline='#CBD5E1', width=3)
    d.text((430, 145), 'Profissional de saúde', font=font(25, True), fill=GRAY)
    d.text((930, 145), 'HEAL+', font=font(25, True), fill=GRAY)
    d.line((800, 120, 800, 1130), fill='#CBD5E1', width=3)
    y = 205
    previous = None
    for index, (lane, label, kind) in enumerate(steps):
        x = 590 if lane == 'actor' else 1010
        if kind == 'start':
            d.ellipse((x-20, y-20, x+20, y+20), fill=NAVY)
            center = (x, y)
        elif kind == 'end':
            d.ellipse((x-25, y-25, x+25, y+25), fill=WHITE, outline=NAVY, width=5)
            d.ellipse((x-14, y-14, x+14, y+14), fill=NAVY)
            center = (x, y)
        elif kind == 'decision':
            d.polygon([(x, y-50), (x+95, y), (x, y+50), (x-95, y)], fill=BLUE, outline=TEAL)
            wrapped(d, (x, y), label, 150, font(22, True), anchor='mm', align='center')
            center = (x, y)
        else:
            rect = (x-175, y-48, x+175, y+48)
            box(d, rect, label, fill=BLUE if lane == 'system' else WHITE, text_size=23)
            center = (x, y)
        if previous:
            arrow(d, previous, (center[0], center[1]-58 if kind not in ('start','end') else center[1]-28))
        previous = (center[0], center[1]+58 if kind not in ('start','end') else center[1]+28)
        y += 125
    path = DIAGRAMS / filename
    img.save(path, dpi=(160, 160))
    return path

def entity_box(d, rect, title, fields):
    x1,y1,x2,y2 = rect
    d.rounded_rectangle(rect, radius=16, fill=WHITE, outline=NAVY, width=4)
    d.rectangle((x1,y1,x2,y1+55), fill=NAVY)
    d.text(((x1+x2)//2,y1+28), title, font=font(27,True), fill=WHITE, anchor='mm')
    d.multiline_text((x1+20,y1+76), '\n'.join(fields), font=font(21), fill=DARK, spacing=10)

def save_erd():
    img=Image.new('RGB',(1800,1100),LIGHT); d=ImageDraw.Draw(img)
    d.text((900,50),'Diagrama entidade-relacionamento — HEAL+',font=font(44,True),fill=NAVY,anchor='mm')
    boxes={
      'USUARIO':(80,150,500,470), 'PACIENTE':(690,130,1110,500),
      'AVALIACAO':(1290,110,1720,610), 'AGENDAMENTO':(690,680,1110,1020)}
    entity_box(d,boxes['USUARIO'],'USUARIO',['PK uid: UUID','display_name: texto','email: texto','role: profissional','settings: JSON','created_at / updated_at'])
    entity_box(d,boxes['PACIENTE'],'PACIENTE',['PK id: UUID','FK user_id → USUARIO','name: texto','phone / email: texto','birth_date: texto','notes: texto','archived: booleano'])
    entity_box(d,boxes['AVALIACAO'],'AVALIACAO',['PK id: UUID','FK patient_id → PACIENTE','FK user_id → USUARIO','date: texto','wound_location / etiology','pain_level: 0..10','TIMERS: JSON','images + ROIs: JSON','notes / signature'])
    entity_box(d,boxes['AGENDAMENTO'],'AGENDAMENTO',['PK id: UUID','FK patient_id → PACIENTE','FK user_id → USUARIO','date / time: texto','type / status: texto','notes: texto'])
    arrow(d,(500,300),(690,300)); d.text((595,275),'1 : N',font=font(23,True),fill=TEAL,anchor='mm')
    arrow(d,(1110,315),(1290,315)); d.text((1200,290),'1 : N',font=font(23,True),fill=TEAL,anchor='mm')
    arrow(d,(900,500),(900,680)); d.text((940,590),'1 : N',font=font(23,True),fill=TEAL)
    path=DIAGRAMS/'erd-healplus.png'; img.save(path,dpi=(160,160)); return path

def class_box(d, rect, title, attrs, ops):
    x1,y1,x2,y2=rect; d.rounded_rectangle(rect,radius=14,fill=WHITE,outline=TEAL,width=4)
    d.rectangle((x1,y1,x2,y1+54),fill=TEAL); d.text(((x1+x2)//2,y1+27),title,font=font(26,True),fill=WHITE,anchor='mm')
    sep=y1+54+len(attrs)*31+16; d.line((x1,sep,x2,sep),fill=TEAL,width=3)
    d.multiline_text((x1+18,y1+70),'\n'.join(attrs),font=font(20),fill=DARK,spacing=7)
    d.multiline_text((x1+18,sep+16),'\n'.join(ops),font=font(20),fill=DARK,spacing=7)

def save_class_diagram():
    img=Image.new('RGB',(1800,1150),LIGHT); d=ImageDraw.Draw(img)
    d.text((900,50),'Diagrama de classes de domínio — HEAL+',font=font(44,True),fill=NAVY,anchor='mm')
    class_box(d,(70,150,500,550),'Profissional',['+ uid: UUID','+ nome: string','+ email: string','+ preferências: objeto'],['+ autenticar()','+ atualizarPerfil()'])
    class_box(d,(680,130,1120,600),'Paciente',['+ id: UUID','+ nome: string','+ contato: string','+ nascimento: string','+ arquivado: boolean'],['+ cadastrar()','+ atualizar()','+ arquivar()'])
    class_box(d,(1290,100,1730,690),'Avaliacao',['+ id: UUID','+ data: string','+ localização: string','+ etiologia: string','+ dor: number','+ timers: objeto','+ imagens: ImagemFerida[]'],['+ registrar()','+ atualizar()','+ comparar()'])
    class_box(d,(680,760,1120,1080),'Agendamento',['+ id: UUID','+ data: string','+ hora: string','+ tipo: string','+ status: string'],['+ agendar()','+ reagendar()','+ cancelar()'])
    arrow(d,(500,330),(680,330)); d.text((590,305),'1   possui   *',font=font(22,True),fill=TEAL,anchor='mm')
    arrow(d,(1120,340),(1290,340)); d.text((1205,315),'1   recebe   *',font=font(22,True),fill=TEAL,anchor='mm')
    arrow(d,(900,600),(900,760)); d.text((945,680),'1 agenda *',font=font(22,True),fill=TEAL)
    path=DIAGRAMS/'classes-healplus.png'; img.save(path,dpi=(160,160)); return path

def actor(d,x,y,label):
    d.ellipse((x-22,y-105,x+22,y-61),outline=NAVY,width=4); d.line((x,y-61,x,y+10),fill=NAVY,width=4)
    d.line((x-45,y-30,x+45,y-30),fill=NAVY,width=4); d.line((x,y+10,x-40,y+70),fill=NAVY,width=4); d.line((x,y+10,x+40,y+70),fill=NAVY,width=4)
    wrapped(d,(x,y+90),label,230,font(23,True),anchor='ma',align='center')

def save_use_case():
    img=Image.new('RGB',(1800,1250),LIGHT); d=ImageDraw.Draw(img)
    d.text((900,48),'Diagrama geral de casos de uso — HEAL+',font=font(44,True),fill=NAVY,anchor='mm')
    d.rounded_rectangle((390,105,1720,1180),radius=24,fill=WHITE,outline=NAVY,width=4)
    d.text((430,135),'Fronteira do sistema HEAL+',font=font(27,True),fill=NAVY)
    actor(d,190,390,'Visitante'); actor(d,190,820,'Profissional de saúde')
    cases=[('UC01 Cadastrar conta',670,230,'visitor'),('UC02 Autenticar',1050,230,'both'),('UC03 Gerenciar perfil',1430,230,'professional'),('UC04 Gerenciar pacientes',670,430,'professional'),('UC05 Registrar avaliação',1050,430,'professional'),('UC06 Anexar imagem e marcar ROI',1430,430,'professional'),('UC07 Consultar histórico',670,650,'professional'),('UC08 Gerenciar agenda',1050,650,'professional'),('UC09 Consultar relatórios',1430,650,'professional'),('UC10 Comparar evolução',820,890,'professional'),('UC11 Configurar preferências',1280,890,'professional'),('UC12 Encerrar sessão',1050,1080,'professional')]
    for label,x,y,who in cases:
        d.ellipse((x-200,y-55,x+200,y+55),fill=BLUE,outline=TEAL,width=4)
        wrapped(d,(x,y),label,350,font(23,True),anchor='mm',align='center')
        if who=='visitor': d.line((240,360,x-200,y),fill=GRAY,width=2)
        elif who=='both':
            d.line((240,360,x-200,y),fill=GRAY,width=2); d.line((240,790,x-200,y),fill=GRAY,width=2)
        else: d.line((240,790,x-200,y),fill=GRAY,width=2)
    path=DIAGRAMS/'casos-de-uso-geral.png'; img.save(path,dpi=(160,160)); return path

def save_sequence(filename,title,lanes,messages):
    img=Image.new('RGB',(1800,1100),LIGHT); d=ImageDraw.Draw(img)
    d.text((900,48),title,font=font(42,True),fill=NAVY,anchor='mm')
    xs=[170+i*(1460//(len(lanes)-1)) for i in range(len(lanes))]
    for x,label in zip(xs,lanes):
        box(d,(x-125,105,x+125,175),label,fill=BLUE,text_size=22)
        d.line((x,175,x,1040),fill='#94A3B8',width=3)
    y=245
    for src,dst,label in messages:
        x1,x2=xs[src],xs[dst]; arrow(d,(x1,y),(x2,y),fill=TEAL,width=3)
        wrapped(d,((x1+x2)//2,y-15),label,max(170,abs(x2-x1)-50),font(20,True),anchor='ms',align='center')
        y+=95
    path=DIAGRAMS/filename; img.save(path,dpi=(160,160)); return path

def clear_body(doc):
    body=doc._element.body
    for child in list(body):
        if child.tag != qn('w:sectPr'): body.remove(child)

def replace_runs(container, replacements):
    for p in container.paragraphs:
        for run in p.runs:
            for old,new in replacements.items(): run.text=run.text.replace(old,new)

def configure_styles(doc):
    normal=doc.styles['Normal']; normal.font.name='Arial'; normal.font.size=Pt(11)
    normal._element.rPr.rFonts.set(qn('w:eastAsia'),'Arial')
    normal.paragraph_format.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY
    normal.paragraph_format.line_spacing=1.5
    normal.paragraph_format.space_after=Pt(6)
    for name,size,color in [('Heading 1',16,NAVY),('Heading 2',14,TEAL),('Heading 3',12,DARK)]:
        style=doc.styles[name]; style.font.name='Arial'; style.font.size=Pt(size); style.font.bold=True; style.font.color.rgb=RGBColor.from_string(color[1:])
        style._element.rPr.rFonts.set(qn('w:eastAsia'),'Arial'); style.paragraph_format.keep_with_next=True
    if 'Caption' in doc.styles:
        doc.styles['Caption'].font.name='Arial'; doc.styles['Caption'].font.size=Pt(9); doc.styles['Caption'].font.italic=True

def new_doc(template,title):
    doc=Document(template); doc.core_properties.title=title; doc.core_properties.author='Pedro Antonio Silvestre Tescaro'
    for section in doc.sections:
        replace_runs(section.header, {'[ Nome do Projeto Final de Curso ]':'HEAL+','Nome do Projeto Final de Curso':'HEAL+'})
        replace_runs(section.footer, {'[ Nome do Projeto Final de Curso ]':'HEAL+','Nome do Projeto Final de Curso':'HEAL+'})
    clear_body(doc); configure_styles(doc)
    settings=doc.settings._element; update=OxmlElement('w:updateFields'); update.set(qn('w:val'),'true'); settings.append(update)
    return doc

def set_cell_shading(cell, fill):
    tcPr=cell._tc.get_or_add_tcPr(); shd=tcPr.find(qn('w:shd'))
    if shd is None: shd=OxmlElement('w:shd'); tcPr.append(shd)
    shd.set(qn('w:fill'),fill)

def table(doc, headers, rows, widths=None):
    t=doc.add_table(rows=1, cols=len(headers)); t.style='Table Grid'; t.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,h in enumerate(headers):
        cell=t.rows[0].cells[i]; cell.text=str(h); set_cell_shading(cell,NAVY[1:]); cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
        for run in cell.paragraphs[0].runs: run.font.bold=True; run.font.color.rgb=RGBColor(255,255,255); run.font.name='Arial'; run.font.size=Pt(9)
    trPr=t.rows[0]._tr.get_or_add_trPr(); tblHeader=OxmlElement('w:tblHeader'); tblHeader.set(qn('w:val'),'true'); trPr.append(tblHeader)
    for row in rows:
        cells=t.add_row().cells
        for i,val in enumerate(row):
            cells[i].text=str(val); cells[i].vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
            for p in cells[i].paragraphs:
                p.paragraph_format.space_after=Pt(2); p.paragraph_format.line_spacing=1.0
                for run in p.runs: run.font.name='Arial'; run.font.size=Pt(8.5)
    return t

def paragraph(doc,text='',bold=False,center=False):
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER if center else WD_ALIGN_PARAGRAPH.JUSTIFY
    r=p.add_run(text); r.bold=bold; r.font.name='Arial'; r.font.size=Pt(11)
    return p

def bullets(doc,items):
    for item in items:
        p=doc.add_paragraph(); p.paragraph_format.left_indent=Cm(.7); p.paragraph_format.first_line_indent=Cm(-.35); p.add_run('• ' + item)

def title_page(doc,document_name,subtitle):
    for _ in range(3): doc.add_paragraph()
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=p.add_run('HEAL+'); r.bold=True; r.font.name='Arial'; r.font.size=Pt(28); r.font.color.rgb=RGBColor.from_string(NAVY[1:])
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=p.add_run('Sistema independente de registro e acompanhamento de feridas'); r.font.name='Arial'; r.font.size=Pt(13)
    for _ in range(3): doc.add_paragraph()
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=p.add_run(document_name); r.bold=True; r.font.name='Arial'; r.font.size=Pt(20)
    paragraph(doc,subtitle,center=True)
    for _ in range(5): doc.add_paragraph()
    paragraph(doc,'Pedro Antonio Silvestre Tescaro',center=True)
    paragraph(doc,'Versão 1.0 — 03/08/2026',center=True)
    doc.add_page_break()
    doc.add_heading('Controle do documento',level=1)
    table(doc,['Versão','Data','Responsável','Descrição'],[['1.0','03/08/2026','Pedro Antonio Silvestre Tescaro','Emissão inicial alinhada ao sistema web HEAL+.']])
    doc.add_heading('Índice',level=1)
    paragraph(doc,'Os títulos e subtítulos a seguir estão organizados na mesma sequência em que aparecem no documento. No Microsoft Word, use Referências > Sumário para gerar a paginação automática.')

def add_picture(doc,path,caption):
    doc.add_picture(str(path),width=Inches(6.35)); shape=doc.inline_shapes[-1]; shape._inline.docPr.set('descr',caption); shape._inline.docPr.set('title',caption); p=doc.paragraphs[-1]; p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    c=doc.add_paragraph(style='Caption' if 'Caption' in doc.styles else None); c.alignment=WD_ALIGN_PARAGRAPH.CENTER; c.add_run(caption)

def heading_list(doc,items):
    for item in items: paragraph(doc,item)
    doc.add_page_break()
def build_vision():
    doc=new_doc(SRC/'1. Documento Visão.docx','Documento de Visão — HEAL+')
    title_page(doc,'Documento de Visão','Escopo, contexto, planejamento e viabilidade do produto')
    heading_list(doc,['1. Objetivo','2. Necessidade do negócio','3. Descrição do escopo','4. Equipe','5. Especificações técnicas','6. Riscos','7. Cronograma de marcos resumido','8. Orçamento resumido'])
    doc.add_heading('1. Objetivo',level=1)
    paragraph(doc,'O HEAL+ é um sistema web independente destinado a profissionais de saúde que registram e acompanham feridas. O produto centraliza dados do paciente, avaliações clínicas estruturadas, fotografias, marcações manuais de regiões de interesse, agenda, histórico evolutivo, comparação entre avaliações e relatórios. A solução busca substituir registros dispersos por um fluxo único, rastreável e acessível em navegador.')
    doc.add_heading('2. Necessidade do negócio',level=1)
    paragraph(doc,'O cenário de referência é o atendimento ambulatorial realizado por profissionais ou pequenas clínicas de cuidado de feridas. Nesse contexto, anotações em papel, fotografias armazenadas fora do prontuário e planilhas independentes dificultam a consulta do histórico, a comparação entre atendimentos e a organização da agenda. A ausência de vínculo entre paciente, avaliação e imagem também aumenta o risco de perda de contexto e de acesso indevido.')
    paragraph(doc,'A solução proposta organiza cada registro sob a conta do profissional responsável, mantém uma linha do tempo por paciente e apresenta os dados de modo padronizado. O benefício esperado é reduzir retrabalho de documentação, melhorar a continuidade do acompanhamento e tornar mais claro o acesso às informações necessárias durante o atendimento.')
    doc.add_heading('3. Descrição do escopo',level=1)
    doc.add_heading('3.1 Escopo incluído',level=2)
    bullets(doc,['Landing page institucional e acesso à área clínica.','Cadastro de conta, autenticação por e-mail ou Google, recuperação de senha e encerramento de sessão.','Perfil profissional, preferências de tema e notificações.','Cadastro, consulta, edição, pesquisa e arquivamento de pacientes.','Registro e edição de avaliações com localização, etiologia, dor, exsudato, bordas, pele perilesional, sinais de infecção, estrutura TIMERS, comorbidades, medicamentos, observações e assinatura.','Upload de imagens clínicas em armazenamento privado e marcação manual de regiões de interesse.','Histórico longitudinal do paciente e comparação visual entre avaliações.','Agenda com inclusão, alteração, status e cancelamento de atendimentos.','Dashboard, relatórios clínicos e visualização preparada para impressão.','Controle de acesso por usuário no banco e no armazenamento.'])
    doc.add_heading('3.2 Fora do escopo',level=2)
    bullets(doc,['Emissão de diagnóstico, prescrição ou decisão clínica pelo software.','Integração obrigatória com plataformas, redes ou instituições externas.','Faturamento, estoque, folha de pagamento ou gestão financeira da clínica.','Portal de acesso direto para pacientes nesta versão.','Aplicativo móvel nativo e funcionamento totalmente desconectado.','Administração multiempresa e consolidação de dados entre organizações.'])
    doc.add_heading('4. Equipe',level=1)
    table(doc,['Integrante','Formação/experiência considerada','Papéis e responsabilidades'],[['Pedro Antonio Silvestre Tescaro','Desenvolvimento de sistemas e elaboração acadêmica do produto','Análise de requisitos; modelagem; desenvolvimento frontend; integração com Supabase; testes; documentação e validação.']])
    doc.add_heading('5. Especificações técnicas',level=1)
    table(doc,['Camada','Tecnologia/decisão','Finalidade'],[
      ['Interface','React 18, TypeScript, Vite, React Router e Tailwind CSS','Aplicação web responsiva, navegação e componentes tipados.'],
      ['Formulários','React Hook Form e Zod','Validação de dados antes da persistência.'],
      ['Serviços','Supabase Auth, Postgres, Realtime e Storage','Autenticação, dados relacionais, atualização de tela e arquivos.'],
      ['Segurança','Row Level Security, políticas por pasta e URLs temporárias','Isolamento dos registros e imagens por usuário autenticado.'],
      ['Testes','Vitest, React Testing Library e Playwright','Testes unitários, de componentes e de fluxo.'],
      ['Arquitetura','SPA modular por funcionalidade, serviços de dados e componentes reutilizáveis','Separação entre apresentação, regras de formulário e persistência.']])
    paragraph(doc,'A aplicação utiliza apenas variáveis públicas de configuração no navegador. Chaves administrativas e segredos não integram o código cliente. Imagens de feridas permanecem em bucket privado e são exibidas por endereços temporários autorizados.')
    doc.add_heading('6. Riscos',level=1)
    table(doc,['ID','Risco','Prob.','Impacto','Resposta planejada'],[
      ['R01','Configuração incorreta das políticas de acesso','Média','Alto','Aplicar migração versionada; executar testes entre usuários; revisar regras antes da entrega.'],
      ['R02','Indisponibilidade temporária do serviço em nuvem','Baixa','Alto','Exibir falha de forma segura; preservar formulário quando possível; repetir operação sem duplicar dados.'],
      ['R03','Upload de fotografia muito grande ou incompatível','Média','Médio','Validar MIME e limite de 10 MB no cliente e no bucket.'],
      ['R04','Mudança de requisito durante o semestre','Média','Médio','Manter rastreabilidade RF × regra de negócio e registrar versão do documento.'],
      ['R05','Perda de prazo por acúmulo de testes e documentação','Média','Médio','Entregas incrementais, critérios de aceite e validação contínua do build.'],
      ['R06','Uso clínico interpretado além do escopo','Baixa','Alto','Exibir avisos de responsabilidade profissional e não oferecer diagnóstico ou prescrição.'],
      ['R07','Exposição de dados em dispositivo compartilhado','Média','Alto','Encerrar sessão globalmente, limpar rascunhos locais e evitar dados sensíveis em mensagens de erro.']])
    doc.add_heading('7. Cronograma de marcos resumido',level=1)
    table(doc,['Marco','Data-alvo'],[
      ['Início e análise dos documentos de base','03/08/2026'],['Especificação de requisitos e regras de negócio','14/08/2026'],['Modelagem de atividades, domínio e casos de uso','28/08/2026'],['Alinhamento da landing page e do produto ao escopo','18/09/2026'],['Testes unitários e de componentes','02/10/2026'],['Testes de aceitação dos fluxos principais','16/10/2026'],['Configuração do ambiente de entrega','30/10/2026'],['Entrega do projeto e documentação final','06/11/2026']])
    doc.add_heading('8. Orçamento resumido',level=1)
    paragraph(doc,'O orçamento considera uma execução acadêmica com infraestrutura já disponível. Os valores abaixo representam desembolso direto previsto, não a valoração comercial das horas de desenvolvimento.')
    table(doc,['Item','Premissa','Custo previsto'],[
      ['Desenvolvimento e documentação','Realizados pelo autor no contexto acadêmico','R$ 0,00'],['Computador e acesso à internet','Recursos existentes','R$ 0,00'],['Bibliotecas e ferramentas','Licenças de código aberto','R$ 0,00'],['Supabase','Plano gratuito durante desenvolvimento e demonstração','R$ 0,00'],['Domínio/hospedagem de produção','Não contratado nesta etapa','R$ 0,00'],['Margem de contingência','Eventual teste de serviço ou material de apresentação','R$ 200,00'],['Total de desembolso previsto','','R$ 200,00']])
    path=OUT/'1. Documento de Visão - HEAL+.docx'; doc.save(path); return path

def build_activities(activity_paths):
    doc=new_doc(SRC/'2. Atividades do Negócio.docx','Atividades do Negócio — HEAL+')
    title_page(doc,'Atividades do Negócio','Fluxos operacionais e regras associadas')
    heading_list(doc,['1. Objetivo','2. Participantes do processo','3. Atividade: registrar acompanhamento clínico','4. Atividade: organizar agenda','5. Atividade: consultar evolução e emitir relatório','6. Indicadores e exceções'])
    doc.add_heading('1. Objetivo',level=1)
    paragraph(doc,'Este documento descreve as atividades do negócio atendidas pelo HEAL+, seus participantes, entradas, decisões, saídas e exceções. Os diagramas representam o comportamento esperado do sistema web implementado.')
    doc.add_heading('2. Participantes do processo',level=1)
    table(doc,['Participante','Responsabilidade'],[['Visitante','Criar uma conta ou iniciar autenticação.'],['Profissional de saúde','Cadastrar pacientes, produzir registros, organizar a agenda e consultar a evolução.'],['HEAL+','Validar dados, aplicar o isolamento por conta, persistir registros e apresentar histórico e relatórios.']])
    doc.add_heading('3. Atividade: registrar acompanhamento clínico',level=1)
    paragraph(doc,'Entrada: profissional autenticado e paciente cadastrado. Saída: avaliação vinculada ao paciente e disponível no histórico.')
    add_picture(doc,activity_paths[0],'Figura 1 — Fluxo de registro de uma avaliação clínica.')
    table(doc,['Etapa','Responsável','Regra/resultado'],[
      ['Selecionar paciente','Profissional','Somente pacientes pertencentes à conta podem ser escolhidos.'],['Preencher avaliação','Profissional','Data, paciente e campos obrigatórios devem ser informados; dor aceita 0 a 10.'],['Anexar fotografia','Profissional/HEAL+','Somente JPEG, PNG ou WebP até 10 MB; o arquivo permanece privado.'],['Marcar ROI','Profissional','A região é traçada manualmente e vinculada à imagem.'],['Validar e salvar','HEAL+','O registro recebe identificador, data de criação e vínculo com usuário e paciente.'],['Consultar histórico','Profissional','A nova avaliação aparece na linha do tempo do paciente.']])
    doc.add_heading('4. Atividade: organizar agenda',level=1)
    paragraph(doc,'Entrada: paciente cadastrado, data, horário e tipo de atendimento. Saída: compromisso incluído e ordenado cronologicamente.')
    add_picture(doc,activity_paths[1],'Figura 2 — Fluxo de inclusão e manutenção de um agendamento.')
    table(doc,['Decisão','Tratamento'],[['Dados válidos','Salvar agendamento com status Pendente, Confirmado, Realizado ou Cancelado.'],['Paciente não pertence à conta','Negar a operação sem revelar dados de outra conta.'],['Alteração necessária','Permitir editar data, hora, tipo, status e observação.'],['Cancelamento definitivo','Remover o compromisso mediante ação explícita do profissional.']])
    doc.add_heading('5. Atividade: consultar evolução e emitir relatório',level=1)
    paragraph(doc,'Entrada: paciente com uma ou mais avaliações. Saída: histórico consultado, comparação entre dois registros ou relatório preparado para impressão.')
    add_picture(doc,activity_paths[2],'Figura 3 — Fluxo de consulta, comparação e relatório.')
    bullets(doc,['A consulta histórica ordena os registros por data e conserva o vínculo com suas imagens.','A comparação exige a seleção de duas avaliações do mesmo paciente.','O relatório apresenta dados registrados e não substitui a interpretação do profissional.','A interface não expõe um registro quando o identificador solicitado pertence a outra conta.'])
    doc.add_heading('6. Indicadores e exceções',level=1)
    table(doc,['Aspecto','Indicador/critério'],[['Completude','Avaliação salva apenas após validação dos campos obrigatórios.'],['Rastreabilidade','100% das avaliações e compromissos vinculados a usuário e paciente.'],['Privacidade','Acesso negado quando o proprietário autenticado não coincide com user_id.'],['Continuidade','Histórico atualizado após inclusão ou alteração.'],['Falha de imagem','A avaliação textual pode ser salva com aviso de falha; o sistema informa a quantidade efetivamente enviada.'],['Sessão expirada','Rota protegida redireciona ao login e remove rascunho clínico local.']])
    path=OUT/'2. Atividades do Negócio - HEAL+.docx'; doc.save(path); return path

RF = [
('RF01','Cadastrar conta','Alta','Permitir cadastro com nome, e-mail e senha e preparar o perfil profissional.'),
('RF02','Autenticar e recuperar acesso','Alta','Permitir login por e-mail/senha ou Google, recuperação de senha e encerramento global da sessão.'),
('RF03','Gerenciar perfil e preferências','Média','Consultar e alterar nome, área profissional, clínica, telefone, foto, tema e notificações.'),
('RF04','Gerenciar pacientes','Alta','Cadastrar, pesquisar, consultar, editar e arquivar pacientes da própria conta.'),
('RF05','Registrar avaliação clínica','Alta','Salvar data, paciente, ferida, dor, exsudato, bordas, pele perilesional, sinais, TIMERS, condições, medicamentos, notas e assinatura.'),
('RF06','Editar avaliação clínica','Alta','Carregar avaliação existente, validar alterações e manter o vínculo com usuário e paciente.'),
('RF07','Gerenciar imagens e ROI','Alta','Enviar imagens permitidas ao bucket privado e registrar marcações manuais normalizadas por imagem.'),
('RF08','Consultar histórico','Alta','Listar avaliações do paciente em ordem de data com detalhes e imagens autorizadas.'),
('RF09','Gerenciar agenda','Média','Incluir, alterar, ordenar e excluir compromissos vinculados a pacientes.'),
('RF10','Consultar relatórios','Média','Listar registros, abrir detalhes clínicos e disponibilizar visualização para impressão.'),
('RF11','Comparar evolução','Média','Selecionar duas avaliações do mesmo paciente e exibir diferenças clínicas e visuais.'),
('RF12','Exibir dashboard','Média','Apresentar resumo de pacientes, avaliações e próximos atendimentos.'),
('RF13','Sincronizar alterações','Média','Atualizar listas de pacientes, avaliações e compromissos após mudanças no banco.')]

RNF = [
('RNF01','Segurança de acesso','Alta','Toda rota clínica exige autenticação; políticas de linha restringem dados ao proprietário.'),
('RNF02','Privacidade de imagens','Alta','Fotografias clínicas ficam em bucket privado e são exibidas por URL temporária.'),
('RNF03','Proteção de configuração','Alta','O frontend utiliza somente URL e chave pública do Supabase; segredos administrativos não podem ser incorporados.'),
('RNF04','Validação e integridade','Alta','Formulários devem validar campos e vínculos; dor deve permanecer entre 0 e 10.'),
('RNF05','Usabilidade','Média','Interface responsiva, navegação consistente, mensagens de erro acionáveis e estados vazios explicativos.'),
('RNF06','Acessibilidade','Média','Controles com rótulos, navegação por teclado, indicação de etapa e respeito a movimento reduzido.'),
('RNF07','Desempenho','Média','Listagens principais devem ser ordenadas e indexadas por usuário, paciente e data.'),
('RNF08','Compatibilidade','Média','Aplicação suportada nas versões atuais de Chrome, Edge e Firefox em desktop e dispositivos móveis.'),
('RNF09','Manutenibilidade','Média','Código TypeScript modular por funcionalidade, migração versionada e testes automatizados.'),
('RNF10','Tolerância a falhas','Média','Erros remotos não devem expor dados nem publicar identidade obsoleta durante troca de sessão.'),
('RNF11','Limite de arquivo','Média','Aceitar JPEG, PNG e WebP com tamanho máximo de 10 MB.'),
('RNF12','Responsabilidade clínica','Alta','Relatórios e telas devem indicar que os registros apoiam documentação e não emitem diagnóstico ou prescrição.')]

RULES = [
('RN01','Somente usuário autenticado acessa a área clínica.','RF02, RF03–RF13'),
('RN02','Cada registro é visível e alterável apenas pelo profissional proprietário.','RF03–RF13'),
('RN03','Toda avaliação e todo compromisso devem referenciar paciente da mesma conta.','RF05, RF06, RF09'),
('RN04','Dor aceita valor inteiro de 0 a 10; paciente e data são obrigatórios.','RF05, RF06'),
('RN05','Imagem aceita apenas JPEG, PNG ou WebP até 10 MB.','RF07'),
('RN06','A ROI é manual, vinculada à imagem e armazenada em coordenadas normalizadas.','RF07'),
('RN07','Paciente arquivado permanece no histórico e pode ser reativado.','RF04, RF08'),
('RN08','Comparação usa exatamente duas avaliações do mesmo paciente.','RF11'),
('RN09','Status de agenda: Pendente, Confirmado, Realizado ou Cancelado.','RF09'),
('RN10','O produto não emite diagnóstico nem prescrição.','RF05, RF10, RF11'),
('RN11','Ao encerrar ou trocar de conta, rascunhos clínicos locais da conta anterior são removidos.','RF02'),
('RN12','A exclusão de compromisso exige ação explícita do profissional.','RF09')]

def build_requirements(erd_path,class_path):
    doc=new_doc(SRC/'3. Requisitos do Sistema.docx','Requisitos do Sistema — HEAL+')
    title_page(doc,'Documento de Requisitos','Requisitos funcionais, não funcionais e regras de negócio')
    heading_list(doc,['1. Objetivo','2. Técnicas utilizadas na elucidação','3. Requisitos funcionais','4. Requisitos não funcionais','5. Regras de negócio','6. Matriz RF × regras de negócio','7. Modelo de dados','8. Diagrama de classes','9. Critérios gerais de aceite'])
    doc.add_heading('1. Objetivo',level=1)
    paragraph(doc,'Especificar de forma verificável o comportamento, as restrições e as regras do HEAL+. Este documento é a referência para implementação, testes e aceite do sistema independente de registro e acompanhamento de feridas.')
    doc.add_heading('2. Técnicas utilizadas na elucidação',level=1)
    table(doc,['Técnica','Aplicação','Evidência produzida'],[['Análise documental','Seleção apenas do conteúdo relacionado ao sistema e ao fluxo clínico dos arquivos fornecidos.','Vocabulário do domínio, campos clínicos e objetivos do produto.'],['Inspeção do produto','Navegação pelas páginas e formulários existentes.','Inventário de funcionalidades e exceções.'],['Análise do repositório','Leitura de rotas, esquemas Zod, serviços Supabase e testes.','Requisitos compatíveis com o comportamento implementado.'],['Modelagem','Construção de atividades, casos de uso, entidades e classes.','Diagramas e rastreabilidade.'],['Revisão de consistência','Comparação entre landing page, sistema, requisitos e regras.','Remoção de dependências e escopos externos.']])
    doc.add_heading('3. Requisitos funcionais',level=1)
    paragraph(doc,'Os requisitos estão agrupados pelo fluxo do produto: acesso, cadastro clínico, acompanhamento, agenda e consulta.')
    table(doc,['ID','Nome','Prioridade','Especificação'],RF)
    doc.add_heading('4. Requisitos não funcionais',level=1)
    table(doc,['ID','Nome','Prioridade','Descrição'],RNF)
    doc.add_heading('5. Regras de negócio',level=1)
    table(doc,['ID','Regra','Requisitos relacionados'],RULES)
    doc.add_heading('6. Matriz RF × regras de negócio',level=1)
    matrix=[]
    for rf,_,_,_ in RF:
        linked=', '.join(rn for rn,_,refs in RULES if rf in refs or ('–' in refs and rf in ('RF03','RF04','RF05','RF06','RF07','RF08','RF09','RF10','RF11','RF12','RF13'))) or '—'
        matrix.append([rf,linked])
    table(doc,['Requisito funcional','Regras de negócio aplicáveis'],matrix)
    doc.add_heading('7. Modelo de dados',level=1)
    paragraph(doc,'O modelo mantém o profissional como proprietário de pacientes, avaliações e compromissos. As chaves estrangeiras e as políticas de acesso impedem associações entre contas diferentes.')
    add_picture(doc,erd_path,'Figura 1 — Modelo entidade-relacionamento do HEAL+.')
    doc.add_heading('8. Diagrama de classes',level=1)
    paragraph(doc,'As classes representam o domínio central visto pela aplicação. Serviços de autenticação e persistência realizam as operações, enquanto os objetos de domínio mantêm os atributos apresentados ao usuário.')
    add_picture(doc,class_path,'Figura 2 — Classes de domínio e associações principais.')
    doc.add_heading('9. Critérios gerais de aceite',level=1)
    bullets(doc,['Um usuário não consegue consultar paciente, avaliação ou compromisso de outra conta.','O fluxo cadastrar paciente → registrar avaliação → consultar histórico funciona sem erro de build.','Uma fotografia clínica só é exibida mediante autorização temporária para o proprietário.','Os formulários impedem dados obrigatórios ausentes e arquivos incompatíveis.','A agenda aceita os quatro status definidos e mantém ordenação por data e hora.','A comparação exige duas avaliações do mesmo paciente.','O produto não apresenta dependência institucional ou modular externa para funcionar.'])
    path=OUT/'3. Requisitos do Sistema - HEAL+.docx'; doc.save(path); return path
CASES = [
{'id':'UC01','name':'Cadastrar conta','actor':'Visitante','pre':'Não possuir sessão autenticada.','trigger':'Selecionar Criar conta.','main':'1. Informar nome, e-mail e senha.\n2. Sistema valida os campos.\n3. Sistema cria a conta no serviço de autenticação.\n4. Sistema cria o perfil profissional.\n5. Usuário confirma o e-mail quando exigido.','alt':'A1. E-mail já cadastrado: exibir mensagem genérica.\nA2. Senha inválida: solicitar correção.','post':'Conta e perfil ficam disponíveis para autenticação.','refs':'RF01; RN01'},
{'id':'UC02','name':'Autenticar','actor':'Visitante','pre':'Possuir conta válida ou provedor Google disponível.','trigger':'Informar credenciais e selecionar Entrar.','main':'1. Sistema envia credenciais ao Supabase Auth.\n2. Serviço valida a identidade.\n3. Sistema garante a existência do perfil.\n4. Rota redireciona ao dashboard.','alt':'A1. Credencial inválida: negar sem detalhar a conta.\nA2. E-mail não confirmado: orientar confirmação.\nA3. Usuário solicita recuperação: enviar link sem revelar se o e-mail existe.','post':'Sessão autenticada e rotas clínicas liberadas.','refs':'RF02; RN01; RN11'},
{'id':'UC03','name':'Gerenciar perfil e preferências','actor':'Profissional de saúde','pre':'Estar autenticado.','trigger':'Abrir Perfil ou Configurações.','main':'1. Sistema carrega dados da conta.\n2. Profissional altera campos ou preferências.\n3. Sistema valida e atualiza o registro próprio.\n4. Interface confirma a operação.','alt':'A1. Foto incompatível: rejeitar arquivo.\nA2. Falha remota: preservar tela e mostrar erro seguro.','post':'Perfil e preferências atualizados.','refs':'RF03; RN02; RN05'},
{'id':'UC04','name':'Gerenciar pacientes','actor':'Profissional de saúde','pre':'Estar autenticado.','trigger':'Abrir Pacientes.','main':'1. Sistema lista pacientes da conta.\n2. Profissional pesquisa, abre ou inicia cadastro.\n3. Informa nome e dados opcionais.\n4. Sistema valida e salva.\n5. Registro aparece na listagem.','alt':'A1. Identificador de outra conta: retornar não encontrado.\nA2. Profissional pode editar, arquivar ou reativar o registro.','post':'Paciente criado ou atualizado sob a conta atual.','refs':'RF04; RN02; RN07'},
{'id':'UC05','name':'Registrar avaliação clínica','actor':'Profissional de saúde','pre':'Estar autenticado e possuir paciente cadastrado.','trigger':'Selecionar Nova avaliação.','main':'1. Selecionar paciente.\n2. Informar data e características da ferida.\n3. Registrar dor, exsudato, bordas, pele perilesional, sinais e TIMERS.\n4. Informar condições, medicamentos, notas e assinatura.\n5. Revisar e confirmar.\n6. Sistema valida e salva.','alt':'A1. Campo obrigatório ausente: permanecer na etapa e indicar erro.\nA2. Sessão expirada: redirecionar ao login.','post':'Avaliação vinculada ao paciente e disponível no histórico.','refs':'RF05; RN03; RN04; RN10'},
{'id':'UC06','name':'Editar avaliação clínica','actor':'Profissional de saúde','pre':'Estar autenticado e possuir acesso à avaliação.','trigger':'Selecionar Editar na avaliação.','main':'1. Sistema carrega os dados existentes.\n2. Profissional altera os campos necessários.\n3. Sistema revalida o formulário.\n4. Sistema atualiza apenas o registro da conta atual.','alt':'A1. Registro não encontrado: negar a edição.\nA2. Falha de atualização: manter os valores na tela e informar o problema.','post':'Avaliação atualizada com data de modificação.','refs':'RF06; RN02; RN04'},
{'id':'UC07','name':'Anexar imagem e marcar ROI','actor':'Profissional de saúde','pre':'Estar preenchendo ou editando avaliação.','trigger':'Selecionar uma fotografia.','main':'1. Sistema valida tipo e tamanho.\n2. Profissional visualiza a prévia.\n3. Profissional desenha uma ou mais regiões manuais.\n4. Sistema normaliza as coordenadas.\n5. Arquivo é enviado ao bucket privado.\n6. Metadados e regiões são vinculados à avaliação.','alt':'A1. Arquivo inválido: recusar antes do envio.\nA2. Falha de upload: salvar conteúdo textual quando possível e exibir aviso.','post':'Imagem autorizada e ROI associadas à avaliação.','refs':'RF07; RN05; RN06'},
{'id':'UC08','name':'Consultar histórico','actor':'Profissional de saúde','pre':'Estar autenticado e possuir acesso ao paciente.','trigger':'Abrir detalhes do paciente.','main':'1. Sistema valida o proprietário.\n2. Carrega paciente e avaliações.\n3. Renova endereços temporários das imagens.\n4. Ordena registros por data.\n5. Profissional abre os detalhes desejados.','alt':'A1. Paciente inexistente ou de outra conta: exibir não encontrado.\nA2. Imagem indisponível: manter os dados textuais e informar a falha.','post':'Histórico exibido sem alterar os registros.','refs':'RF08; RN02; RN07'},
{'id':'UC09','name':'Gerenciar agenda','actor':'Profissional de saúde','pre':'Estar autenticado e possuir paciente cadastrado.','trigger':'Abrir Agenda e selecionar Novo agendamento.','main':'1. Selecionar paciente.\n2. Informar data, hora, tipo, status e notas.\n3. Sistema valida o vínculo.\n4. Sistema salva e ordena o compromisso.\n5. Profissional pode alterar status ou demais campos.','alt':'A1. Dados inválidos: solicitar correção.\nA2. Exclusão: pedir ação explícita e remover o compromisso.','post':'Agenda atualizada para a conta atual.','refs':'RF09; RN03; RN09; RN12'},
{'id':'UC10','name':'Consultar relatórios','actor':'Profissional de saúde','pre':'Estar autenticado e possuir avaliações.','trigger':'Abrir Relatórios.','main':'1. Sistema lista registros autorizados.\n2. Profissional filtra ou escolhe um item.\n3. Sistema apresenta paciente, data, achados, notas e imagens disponíveis.\n4. Profissional usa a visualização de impressão.','alt':'A1. Sem registros: mostrar estado vazio e acesso ao cadastro.\nA2. Falha de imagem: não interromper os dados textuais.','post':'Relatório consultado ou preparado para impressão.','refs':'RF10; RN02; RN10'},
{'id':'UC11','name':'Comparar evolução','actor':'Profissional de saúde','pre':'Estar autenticado e possuir pelo menos duas avaliações do mesmo paciente.','trigger':'Abrir Comparar evolução.','main':'1. Selecionar paciente.\n2. Selecionar duas avaliações.\n3. Sistema valida a seleção.\n4. Exibe dados e imagens lado a lado.\n5. Profissional interpreta as diferenças registradas.','alt':'A1. Menos de duas avaliações: orientar novo acompanhamento.\nA2. Seleção inválida: impedir a comparação.','post':'Comparação apresentada sem modificar os dados.','refs':'RF11; RN08; RN10'},
{'id':'UC12','name':'Encerrar sessão','actor':'Profissional de saúde','pre':'Possuir sessão ativa.','trigger':'Selecionar Sair da conta.','main':'1. Sistema remove rascunhos clínicos locais.\n2. Solicita encerramento global ao serviço de autenticação.\n3. Remove canais de atualização ativos.\n4. Redireciona ao login.','alt':'A1. Falha de rede: não fingir encerramento; informar que a sessão local não foi fechada.','post':'Sessão encerrada e dados temporários da conta removidos.','refs':'RF02; RN11'}
]

def build_use_cases(use_case_path,sequence_paths):
    doc=new_doc(SRC/'4. Casos de Uso.docx','Casos de Uso — HEAL+')
    title_page(doc,'Documento de Casos de Uso','Atores, cenários, exceções e sequências')
    heading_list(doc,['1. Objetivo','2. Atores','3. Diagrama geral','4. Relação de casos de uso','5. Especificações detalhadas','6. Diagramas de sequência','7. Rastreabilidade e aceite'])
    doc.add_heading('1. Objetivo',level=1)
    paragraph(doc,'Descrever como os atores interagem com o HEAL+, incluindo pré-condições, fluxo principal, alternativas, pós-condições e vínculo com os requisitos. Os casos refletem as rotas e serviços existentes no sistema web.')
    doc.add_heading('2. Atores',level=1)
    table(doc,['Ator','Descrição','Permissões'],[['Visitante','Pessoa sem sessão ativa.','Acessar landing page, criar conta, autenticar e recuperar acesso.'],['Profissional de saúde','Titular autenticado dos registros clínicos.','Gerenciar o próprio perfil, pacientes, avaliações, imagens, agenda, histórico, relatórios e comparação.'],['Supabase','Serviço técnico externo ao limite da aplicação.','Autenticar, persistir dados, armazenar arquivos e aplicar políticas; não é ator humano.']])
    paragraph(doc,'O único perfil autenticado nesta versão é o profissional titular. O controle de acesso é baseado no proprietário de cada registro.')
    doc.add_heading('3. Diagrama geral',level=1)
    add_picture(doc,use_case_path,'Figura 1 — Casos de uso e atores do HEAL+.')
    doc.add_heading('4. Relação de casos de uso',level=1)
    table(doc,['ID','Caso de uso','Ator principal','Requisitos'],[[c['id'],c['name'],c['actor'],c['refs']] for c in CASES])
    doc.add_heading('5. Especificações detalhadas',level=1)
    for c in CASES:
        doc.add_heading(f"5.{int(c['id'][2:])} {c['id']} — {c['name']}",level=2)
        table(doc,['Campo','Especificação'],[['Objetivo',c['name']],['Ator principal',c['actor']],['Pré-condições',c['pre']],['Gatilho',c['trigger']],['Fluxo principal',c['main']],['Fluxos alternativos/exceções',c['alt']],['Pós-condições',c['post']],['Rastreabilidade',c['refs']]])
    doc.add_heading('6. Diagramas de sequência',level=1)
    paragraph(doc,'Os diagramas seguintes mostram a ordem das mensagens nos três fluxos de maior valor para o negócio.')
    for i,(path,caption) in enumerate(zip(sequence_paths,['Registro de paciente e avaliação.','Inclusão de agendamento.','Comparação e emissão de relatório.']),1):
        doc.add_heading(f'6.{i} {caption}',level=2); add_picture(doc,path,f'Figura {i+1} — {caption}')
    doc.add_heading('7. Rastreabilidade e aceite',level=1)
    table(doc,['Caso','Aceite mínimo'],[
      ['UC01–UC03','Conta criada, login concluído e perfil alterado sem acesso a dados de terceiros.'],
      ['UC04','Paciente criado, pesquisado, editado e arquivado sob a conta autenticada.'],
      ['UC05–UC07','Avaliação validada, salva e vinculada; imagem privada e ROI manual persistidas quando o upload é concluído.'],
      ['UC08','Histórico ordenado e protegido por proprietário.'],
      ['UC09','Compromisso criado, alterado, ordenado e excluído conforme as regras.'],
      ['UC10–UC11','Relatório e comparação usam somente avaliações autorizadas do paciente selecionado.'],
      ['UC12','Sessão encerrada, canais removidos e rascunhos da conta eliminados.']])
    path=OUT/'4. Casos de Uso - HEAL+.docx'; doc.save(path); return path

def build_diagrams():
    activities=[
      save_activity('atividade-avaliacao.png','Atividade — registrar acompanhamento clínico',[('actor','', 'start'),('actor','Acessar área clínica','action'),('actor','Selecionar paciente','action'),('actor','Preencher avaliação','action'),('actor','Anexar imagem e marcar ROI','action'),('system','Dados válidos?','decision'),('system','Salvar e atualizar histórico','action'),('system','', 'end')]),
      save_activity('atividade-agenda.png','Atividade — organizar agenda',[('actor','', 'start'),('actor','Abrir agenda','action'),('actor','Selecionar paciente e horário','action'),('actor','Definir tipo, status e notas','action'),('system','Vínculo e dados válidos?','decision'),('system','Salvar e ordenar compromisso','action'),('actor','Consultar ou editar agenda','action'),('system','', 'end')]),
      save_activity('atividade-relatorio.png','Atividade — consultar evolução e relatório',[('actor','', 'start'),('actor','Selecionar paciente','action'),('system','Carregar histórico autorizado','action'),('actor','Escolher consulta ou comparação','decision'),('system','Exibir dados e imagens','action'),('actor','Revisar e imprimir relatório','action'),('system','', 'end')])]
    erd=save_erd(); classes=save_class_diagram(); uc=save_use_case()
    sequences=[
      save_sequence('sequencia-avaliacao.png','Sequência — paciente e avaliação',['Profissional','Interface','Serviço','Supabase'],[(0,1,'informa dados do paciente'),(1,2,'validar e criar paciente'),(2,3,'insert com user_id'),(3,2,'paciente criado'),(0,1,'preenche avaliação e imagem'),(1,2,'validar, enviar arquivo e salvar'),(2,3,'storage privado + insert'),(3,1,'confirmação e histórico')]),
      save_sequence('sequencia-agenda.png','Sequência — agendamento',['Profissional','Agenda','Serviço','Supabase'],[(0,1,'solicita novo compromisso'),(1,0,'exibe formulário'),(0,1,'informa paciente, data e status'),(1,2,'validar dados'),(2,3,'insert em appointments'),(3,2,'confirma registro'),(2,1,'atualiza listagem'),(1,0,'exibe agenda ordenada')]),
      save_sequence('sequencia-relatorio.png','Sequência — comparação e relatório',['Profissional','Relatórios','Serviço','Supabase'],[(0,1,'seleciona paciente'),(1,2,'solicita avaliações'),(2,3,'select por user_id e patient_id'),(3,2,'retorna dados autorizados'),(2,3,'cria URLs temporárias'),(3,1,'avaliações + imagens'),(0,1,'seleciona duas datas'),(1,0,'exibe comparação e impressão')])]
    return activities,erd,classes,uc,sequences

def document_text(doc):
    parts=[p.text for p in doc.paragraphs]
    for t in doc.tables:
        for row in t.rows:
            parts.extend(cell.text for cell in row.cells)
    return '\n'.join(parts)

def qa(paths, expected_shapes):
    forbidden=[r'\bREDISUS\b',r'\bRNP\b',r'\bFATEC\b',r'inteligência artificial',r'rede neural',r'machine learning',r'\bFHIR\b',r'\bOpenCV\b',r'\bIA\b']
    placeholders=['Descreva aqui','Nome do Requisito','Nome do Grupo','dd/mm/yyyy','[ Nome do Projeto']
    for path,min_shapes in zip(paths,expected_shapes):
        doc=Document(path); text=document_text(doc)
        hits=[term for term in placeholders if term.lower() in text.lower()]
        hits += [pattern for pattern in forbidden if re.search(pattern,text,re.I)]
        if hits: raise RuntimeError(f'{path.name}: conteúdo proibido ou placeholder: {hits}')
        if len(doc.inline_shapes) < min_shapes: raise RuntimeError(f'{path.name}: diagramas ausentes')
        if len(text) < 1500: raise RuntimeError(f'{path.name}: conteúdo insuficiente')
        print(f'OK {path.name}: {len(doc.paragraphs)} parágrafos, {len(doc.tables)} tabelas, {len(doc.inline_shapes)} figuras')

def main():
    activities,erd,classes,uc,sequences=build_diagrams()
    paths=[build_vision(),build_activities(activities),build_requirements(erd,classes),build_use_cases(uc,sequences)]
    qa(paths,[0,3,2,4])
    print('OUTPUTS')
    for path in paths: print(path)

if __name__ == '__main__':
    main()