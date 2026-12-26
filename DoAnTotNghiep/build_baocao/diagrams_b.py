"""Diagrams 3.5 - 3.9"""
from svgkit import *

def d35():
    s=''
    W,H=1220,730
    layers=[(60,110,1100,110,'1. SECURITY FILTER',BLUE,BLUE_D),
            (60,250,1100,110,'2. CONTROLLERS (41)',GREEN,GREEN_D),
            (60,390,1100,110,'3. SERVICES (39)',AMBER,AMBER_D),
            (60,530,1100,120,'4. REPOSITORIES / ENTITIES (44)',GRAY,LINE)]
    for x,y,w,h,l,f,st in layers:
        s=rect(x,y,w,h,fill=f,stroke=st,sw=1.3)
        s+=txt(x+16,y+24,l,size=13,weight='bold',color=st,anchor='start')
    s+=box_label(180,138,330,48,['JwtAuthenticationFilter'],WHITE,BLUE_D,size=12)
    s+=box_label(560,138,330,48,['SecurityFilterChain / CORS'],WHITE,BLUE_D,size=12)
    s+=box_label(940,138,180,48,['@PreAuthorize'],WHITE,BLUE_D,size=12)
    ctrl=[('Auth','180'),('Courses / Lessons','390'),('AI / Agent','600'),('Tests / Flashcards','810'),('Admin / Forum','1020')]
    for name,x in ctrl:
        s+=box_label(int(x)-85,268,170,48,name,WHITE,GREEN_D,size=11)
    svc=[('AuthService','180'),('Personalization','390'),('AI Services','600'),('SM-2 / Test','810'),('Analytics','1020')]
    for name,x in svc:
        s+=box_label(int(x)-85,408,170,48,name,WHITE,AMBER_D,size=11)
    s+=box_label(230,568,280,48,['JpaRepository'],WHITE,LINE,size=12)
    s+=box_label(630,568,280,48,['PostgreSQL / H2'],WHITE,LINE,size=12)
    s+=box_label(1030,568,100,48,['WebClient'],WHITE,LINE,size=11)
    for x in [180,390,600,810,1020]:
        s+=line(x,220,x,250,marker='arrowB')
        s+=line(x,360,x,390,marker='arrowG')
    s+=line(370,518,370,568,marker='arrow')
    s+=line(770,518,770,568,marker='arrow')
    s+=line(1020,518,1080,568,marker='arrow')
    return wrap(W,H,s)

def d36():
    s=''
    W,H=1220,720
    s=rect(60,80,1100,80,fill=BLUE,stroke=BLUE_D,sw=1.3)
    s+=txt(80,105,'APP ROOT / CONTEXT',size=13,weight='bold',color=BLUE_D,anchor='start')
    for x,l in [(230,'App.js'),(460,'AuthContext'),(690,'ThemeContext'),(930,'React Query')]:
        s+=box_label(x-80,112,160,34,l,WHITE,BLUE_D,size=11)
    # desktop
    s+=rect(60,200,520,300,fill=GREEN,stroke=GREEN_D,sw=1.3)
    s+=txt(320,225,'DESKTOP LAYOUT (> 768px)',size=13,weight='bold',color=GREEN_D)
    for i,l in enumerate(['Sidebar (collapsible)','Top Search (Ctrl+K)','Grid Pages','Toast / Theme Toggle']):
        s+=box_label(100,250+i*62,440,40,l,WHITE,GREEN_D,size=12)
    # mobile
    s+=rect(620,200,540,300,fill=AMBER,stroke=AMBER_D,sw=1.3)
    s+=txt(890,225,'MOBILE-FIRST APP SHELL (<= 768px)',size=13,weight='bold',color=AMBER_D)
    for i,l in enumerate(['MobileHeader (Streak / XP)','MobileDrawer (accordion)','BottomTabBar (5 tabs)','FlashcardMobilePage']):
        s+=box_label(660,250+i*62,460,40,l,WHITE,AMBER_D,size=12)
    s+=rect(60,540,1100,100,fill=GRAY,stroke=LINE,sw=1.3)
    s+=txt(80,565,'API / OFFLINE',size=13,weight='bold',color=LINE,anchor='start')
    for x,l in [(250,'Axios Interceptor'),(530,'REST API'),(790,'Service Worker (sw.js)'),(1040,'manifest.json')]:
        s+=box_label(x-100,572,200,42,l,WHITE,LINE,size=11)
    s+=line(320,160,320,200,marker='arrowB'); s+=line(890,160,890,200,marker='arrowB')
    s+=line(320,500,320,540,marker='arrowB'); s+=line(890,500,890,540,marker='arrowB')
    return wrap(W,H,s)

def d37():
    s=''
    W,H=1180,720
    s=''
    steps=[(280,100,['HTTP Request','Authorization: Bearer JWT']),
           (280,205,['JwtAuthenticationFilter','(OncePerRequestFilter)']),
           (280,310,['JwtService','HS256 verify + extract claims']),
           (280,415,['Load UserDetails','ROLE_<role>']),
           (280,520,['SecurityContextHolder','SessionCreationPolicy.STATELESS'])]
    for x,y,l in steps:
        s+=box_label(x-180,y-38,360,76,l,fill=WHITE,stroke=BLUE_D,size=12)
        if y>100: s+=line(280,y-76,280,y-38,marker='arrowB')
    s+=box_label(770,205,280,76,['No Token / Invalid'],fill=AMBER,stroke=AMBER_D,size=12)
    s+=box_label(770,415,280,76,['@PreAuthorize','Role Check'],fill=GREEN,stroke=GREEN_D,size=12)
    s+=line(460,205,770,243,dash='5,4',marker='arrow')
    s+=line(460,520,900,520,marker='arrowG')
    s+=line(900,520,900,491,marker='arrowG')
    s+=box_label(770,600,280,56,['Controller / Service'],fill=GREEN,stroke=GREEN_D,size=12)
    s+=line(900,491,900,600,marker='arrowG')
    return wrap(W,H,s)

def d38():
    s=''
    W,H=1340,800
    groups=[(60,70,620,330,'USER & PERSONALIZATION',BLUE,BLUE_D),
            (700,70,580,330,'CONTENT & VOCABULARY',GREEN,GREEN_D),
            (60,430,620,330,'ASSESSMENT',AMBER,AMBER_D),
            (700,430,580,330,'MOTIVATION & SUPPORT',GRAY,LINE)]
    for x,y,w,h,l,f,st in groups:
        s=rect(x,y,w,h,fill=f,stroke=st,sw=1.3)
        s+=txt(x+w/2,y+20,l,size=13,weight='bold',color=st)
    classes=[(175,140,['User','id, username','role, level']),
             (435,140,['UserLearningProfile','targetLevel','minutes/day']),
             (175,290,['UserMistake','errorTag','resolved']),
             (435,290,['SavedWord','intervalDays','nextReviewDate']),
             (830,140,['Course','level, title']),
             (1080,140,['Lesson','orderIndex']),
             (830,290,['VocabularyWord','level, IPA']),
             (1080,290,['LearningPath','dailyTask']),
             (175,500,['Test','duration']),
             (435,500,['TestSection','skill']),
             (175,650,['TestSession','status, seconds']),
             (435,650,['TestResult / Answer','score, answersJson']),
             (830,500,['DailyChallenge','xpReward']),
             (1080,500,['UserChallenge','completed']),
             (830,650,['AIChatHistory','role, message']),
             (1080,650,['ForumPost','votes'])]
    for x,y,l in classes:
        s+=rect(x-95,y-38,190,76,fill=WHITE,stroke=LINE,sw=1.1)
        s+=txt(x,y-20,l[0],size=12,weight='bold')
        for i,ln in enumerate(l[1:]):
            s+=txt(x-85,y-3+i*14,f'- {ln}',size=10,anchor='start',color=MUTED)
    # associations (orthogonal)
    for a,b in [((270,178),(340,178)),((270,328),(340,328)),
                ((955,178),(985,178)),((925,328),(985,328)),
                ((270,538),(340,538)),((270,688),(340,688)),
                ((955,538),(985,538)),((925,688),(985,688))]:
        s+=line(*a,*b,marker='arrow')
    s+=txt(670,790,'1 : N associations (logical ID links)',size=11,color=MUTED)
    return wrap(W,H,s)

def d39():
    s=''
    W,H=1240,760
    s=''
    # lanes
    for x,label in [(150,'Student'),(470,'Backend'),(790,'Database'),(1090,'AI Service')]:
        s+=txt(x,60,label,size=13,weight='bold')
        s+=line(x,75,x,720,stroke=LINE,dash='4,4')
    s+=startend(150,105,'Start')
    acts=[(150,160,['Placement / Profile'],BLUE,BLUE_D),
          (470,160,['Save Profile'],GREEN,GREEN_D),
          (790,160,['users, profiles'],WHITE,LINE),
          (470,260,['Daily Plan'],GREEN,GREEN_D),
          (790,260,['Due Cards + Mistakes'],WHITE,LINE),
          (470,355,['3 Micro-tasks'],GREEN,GREEN_D),
          (150,440,['Review / Fix'],BLUE,BLUE_D),
          (470,440,['Update Progress'],GREEN,GREEN_D),
          (790,440,['mistakes.resolved'],WHITE,LINE),
          (1090,260,['AI Advice'],AMBER,AMBER_D)]
    for x,y,l,f,st in acts:
        s+=box_label(x-115,y-30,230,60,l,fill=f,stroke=st,size=11)
    s+=diamond(470,215,55,25)
    s+=txt(470,219,'Due?',size=11,weight='bold',color=AMBER_D)
    for a,b in [((150,135),(150,130)),((150,190),(470,130)),
                ((470,190),(470,230)),((470,240),(790,230)),
                ((790,290),(470,325)),((470,385),(150,410)),
                ((150,470),(470,410)),((470,470),(790,410))]:
        s+=line(*a,*b,marker='arrow')
    s+=line(940,290,975,290,marker='arrowG')
    s+=line(975,290,975,230,marker='arrowG')
    s+=line(975,230,585,230,dash='5,4',marker='arrowG')
    s+=startend(790,530,'End')
    s+=line(790,470,790,516,marker='arrow')
    return wrap(W,H,s)
