"""Diagrams 3.10 - 3.13"""
from svgkit import *

def d310():
    s=''
    W,H=1240,820
    s+=startend(620,55,'Start')
    s+=box_label(520,90,200,50,'Select Skill',BLUE,BLUE_D,size=12)
    s+=line(620,69,620,90,marker='arrow')
    s+=box_label(500,170,240,54,['Writing / Speaking'],BLUE,BLUE_D,size=12)
    s+=line(620,140,620,170,marker='arrow')
    s+=diamond(300,285,90,35); s+=txt(300,290,'Skill?',size=12,weight='bold',color=AMBER_D)
    s+=diamond(920,285,90,35); s+=txt(920,290,'Skill?',size=12,weight='bold',color=AMBER_D)
    s+=line(560,197,300,250,marker='arrow'); s+=line(680,197,920,250,marker='arrow')
    # writing branch
    s+=box_label(190,355,220,60,['Text Input'],GREEN,GREEN_D,size=12)
    s+=line(300,320,300,355,marker='arrowG')
    # speaking branch
    s+=box_label(810,340,220,60,['Audio (max 10 MB)'],GREEN,GREEN_D,size=12)
    s+=line(920,320,920,340,marker='arrowG')
    s+=box_label(810,430,220,60,['Whisper STT'],GREEN,GREEN_D,size=12)
    s+=line(920,400,920,430,marker='arrowG')
    s+=box_label(810,520,220,60,['Transcript'],GREEN,GREEN_D,size=12)
    s+=line(920,490,920,520,marker='arrowG')
    s+=box_label(500,520,240,60,['Structured Prompt'],AMBER,AMBER_D,size=12)
    s+=line(300,415,300,550,marker='arrowG'); s+=line(410,550,500,550,marker='arrowG')
    s+=line(810,550,740,550,marker='arrowG')
    s+=box_label(500,625,240,60,['Groq LLM','qwen/qwen3.8-27b'],AMBER,AMBER_D,size=12)
    s+=line(620,580,620,625,marker='arrowG')
    s+=diamond(620,735,90,32); s+=txt(620,740,'JSON OK?',size=11,weight='bold',color=AMBER_D)
    s+=line(620,685,620,703,marker='arrowG')
    s+=box_label(970,625,200,60,['Fallback'],WHITE,AMBER_D,size=12)
    s+=line(710,735,870,655,dash='5,4',marker='arrow')
    s+=box_label(200,625,200,60,['Save Result'],GREEN,GREEN_D,size=12)
    s+=line(530,735,400,655,marker='arrowG')
    s+=startend(620,785,'End')
    s+=line(620,767,620,775,marker='arrow')
    return wrap(W,H,s)

def d311():
    s=''
    W,H=1280,740
    xs=[110,350,600,850,1110]
    names=['Student','TestFlowCtrl','TestFlowService','AIGradingSvc','DB / Groq']
    for x,n in zip(xs,names):
        s+=lifeline(x,80,690,n)
    msgs=[(110,350,130,'1. Start Test (JWT)'),
          (350,600,165,'2. startTest(id, user)'),
          (600,850,200,'3. Create TestSession'),
          (850,1110,235,'4. Save to DB'),
          (600,110,270,'5. sessionId + questions'),
          (110,350,330,'6. Autosave answers'),
          (350,600,365,'7. saveDraft(answersJson)'),
          (600,1110,400,'8. Persist draft'),
          (110,350,455,'9. Submit test'),
          (350,850,490,'10. Grade objective + AI'),
          (850,1110,525,'11. Groq Chat Completions'),
          (600,1110,560,'12. Save TestResult'),
          (600,110,600,'13. Final score')]
    for a,b,y,label in msgs:
        s+=line(a,y,b,y,marker='arrowB')
        s+=txt((a+b)//2,y-7,label,size=10.5,color=INK)
    for x,y,h in [(350,120,40),(600,190,50),(850,225,35),(350,340,40),(600,360,35),
                  (850,480,60),(600,545,40)]:
        s+=activation(x,y,h)
    return wrap(W,H,s)

def d312():
    s=''
    W,H=1220,700
    xs=[120,400,680,960]
    for x,n in zip(xs,['Student','FlashcardCtrl','FlashcardService','DB']):
        s+=lifeline(x,70,650,n)
    msgs=[(120,400,120,'1. GET /flashcards/today'),
          (400,680,155,'2. getTodayCards(user)'),
          (680,960,190,'3. Find SavedWord by user'),
          (960,680,225,'4. Due cards'),
          (680,120,260,'5. Card queue (word, IPA)'),
          (120,400,325,'6. POST /review {rating}'),
          (400,680,360,'7. reviewCard(user, vocabId)'),
          (680,680,395,'8. SM-2: again / hard / good / easy'),
          (680,960,430,'9. Update interval + nextReviewDate'),
          (680,120,495,'10. Next card'),
          (680,120,560,'11. learned when correct >= 5 & interval >= 21')]
    for a,b,y,label in msgs:
        s+=line(a,y,b,y,marker='arrowB')
        s+=txt((a+b)//2,y-7,label,size=10.5)
    for x,y,h in [(400,105,40),(680,150,60),(680,340,50),(680,415,60),(680,525,45)]:
        s+=activation(x,y,h)
    return wrap(W,H,s)

def d313():
    s=''
    W,H=1320,760
    # left SM-2
    s+=txt(340,35,'SM-2 FLOWCHART',size=13,weight='bold',color=BLUE_D)
    s+=startend(340,75,'Start')
    s+=box_label(230,110,220,50,'Receive Rating',BLUE,BLUE_D,size=12)
    s+=diamond(340,235,90,45); s+=txt(340,240,'q >= 3?',size=12,weight='bold',color=AMBER_D)
    s+=box_label(150,330,180,62,['q < 3','n = 0, I = 1'],WHITE,AMBER_D,size=11)
    s+=box_label(360,320,220,62,['n = 0 -> I = 1','n = 1 -> I = 6'],WHITE,GREEN_D,size=11)
    s+=box_label(360,405,220,62,['n >= 2','I = round(I x EF)'],WHITE,GREEN_D,size=11)
    s+=box_label(360,500,220,62,['EF = max(1.3,','EF + 0.1 - (5-q)(...))'],WHITE,GREEN_D,size=10.5)
    s+=box_label(360,585,220,50,['n = n + 1'],WHITE,GREEN_D,size=12)
    s+=startend(340,680,'End')
    s+=txt(340,745,'Implementation: again=1d, hard=x1.2, good=x2.0, easy=x2.5',size=10,color=MUTED)
    for a,b in [((340,100),(340,110)),((340,160),(340,190)),((340,280),(240,299)),
                ((340,280),(470,289)),((470,382),(470,405)),((470,467),(470,500)),
                ((470,562),(470,585)),((470,635),(340,665)),((240,361),(340,665))]:
        s+=line(*a,*b,marker='arrowG')
    s+=line(660,40,660,730,stroke=LINE,dash='6,5')
    # right state machine
    s+=txt(990,35,'TestSession STATE MACHINE',size=13,weight='bold',color=GREEN_D)
    states=[(990,105,'NOT_STARTED'),(990,210,'IN_PROGRESS'),
            (990,315,'SECTION_COMPLETED'),(990,420,'SUBMITTED'),
            (990,525,'TIMED_OUT'),(990,630,'ABANDONED')]
    for x,y,l in states:
        s+=box_label(x-105,y-28,210,56,l,fill=WHITE,stroke=GREEN_D,size=11.5)
    trans=[((990,133),(990,182),'start'),
           ((990,238),(990,287),'next section'),
           ((990,343),(990,392),'submit'),
           ((1095,238),(1190,392),'timeout'),
           ((885,238),(790,602),'abandon'),
           ((990,448),(990,497),'auto-submit')]
    for a,b,l in trans:
        s+=line(*a,*b,marker='arrowG')
        s+=txt((a[0]+b[0])//2+8,(a[1]+b[1])//2,l,size=10,color=MUTED,anchor='start')
    return wrap(W,H,s)
