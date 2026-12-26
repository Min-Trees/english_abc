"""Diagrams 3.14, 3.15, 4.1, 4.2"""
from svgkit import *

def erd_table(x,y,w,header,rows,fill=WHITE,stroke=LINE,hsize=10.5,size=9.5,rh=17,hh=23):
    s=rect(x,y,w,hh,fill=BLUE_D,stroke=BLUE_D,rx=2)
    s+=txt(x+w/2,y+hh/2+4,header,size=hsize,weight='bold',color=WHITE)
    cy=y+hh
    for r in rows:
        s+=rect(x,cy,w,rh,fill=fill,stroke=stroke,rx=0,sw=0.6)
        if r.startswith('PK'):
            s+=txt(x+8,cy+rh/2+3.5,r,size=size,anchor='start',weight='bold',color=BLUE_D)
        else:
            s+=txt(x+8,cy+rh/2+3.5,r,size=size,anchor='start',color=MUTED)
        cy+=rh
    return s,cy

def d314():
    s=''
    W,H=1360,860
    s=txt(W/2,22,'Logical ID link (dashed) vs physical FK (solid)',size=10.5,color=MUTED)
    cols=[(50,['users','password_reset_tokens','user_learning_profiles','user_mistakes','ai_chat_history']),
          (360,['vocabulary_words','saved_words','daily_challenges','user_challenges','user_badges']),
          (680,['mentor_assignments','chat_messages','notifications','forum_posts','forum_comments'])]
    coords={}
    for x,names in cols:
        y=60
        for n in names:
            rows=['PK id','user_id','level / status','created_at'] if n!='vocabulary_words' else ['PK id','word, IPA','level (A1-C2)','meaning_vi']
            box,end=erd_table(x,y,250,n,rows)
            s+=box
            coords[n]=(x+125,y+23,end)
            y=end+30
    # logical links
    for n in ['password_reset_tokens','user_learning_profiles','user_mistakes','ai_chat_history','saved_words','user_challenges','user_badges','mentor_assignments','chat_messages','notifications']:
        if n in coords:
            x,y,_=coords[n]
            s+=line(x-125,y,180,y,dash='5,4',marker='arrowB')
    s+=box_label(1050,100,250,50,['LEGEND'],BLUE,BLUE_D,size=12)
    s+=line(1060,170,1120,170,marker='arrowB')
    s+=txt(1130,174,'logical ID link',size=10.5,anchor='start')
    s+=line(1060,200,1120,200,marker='arrowG')
    s+=txt(1130,204,'physical FK',size=10.5,anchor='start')
    s+=box_label(1050,260,250,120,['Note: users.id is the','central logical key.','FK constraints are','declared explicitly only','for parent-child pairs.'],AMBER,AMBER_D,size=10.5)
    return wrap(W,H,s)

def d315():
    s=''
    W,H=1360,880
    s=txt(W/2,22,'Logical ID link (dashed) vs physical FK (solid)',size=10.5,color=MUTED)
    groups=[(35,60,['courses','lessons','lesson_contents','video_subtitles','lesson_vocabulary','lesson_completion_settings']),
            (335,60,['exercises','exercise_questions','exercise_submissions','lesson_tests','lesson_test_results','mini_tests']),
            (635,60,['tests','test_sections','test_questions','test_sessions','test_answers','test_results']),
            (935,60,['stories','story_steps','user_story_progress','forum_posts','forum_comments','forum_upvotes'])]
    for x,y,names in groups:
        yy=y
        for n in names:
            rows=['PK id','logical ID refs','status / score','created_at']
            box,end=erd_table(x,yy,270,n,rows,rh=16,hh=21,size=9)
            s+=box
            yy=end+22
    # cross links between aligned rows
    for i in range(6):
        y=60+21+16*i+22*i+8
        s+=line(305,y,335,y,dash='5,4',marker='arrowB')
        s+=line(605,y,635,y,dash='5,4',marker='arrowB')
        s+=line(905,y,935,y,dash='5,4',marker='arrowB')
    s+=box_label(440,800,480,50,['test_question_results / quiz_results / certificates (related tables)'],GRAY,LINE,size=10.5)
    return wrap(W,H,s)

def d41():
    s=''
    W,H=1240,740
    s=rect(55,55,520,580,fill=BLUE,stroke=BLUE_D,sw=1.3)
    s+=txt(315,82,'LOCAL DEVELOPMENT',size=13,weight='bold',color=BLUE_D)
    for i,l in enumerate(['Frontend :3001','(setupProxy.js)','Backend :8085','PostgreSQL :5432']):
        s+=box_label(110,110+i*70,410,40,l,WHITE,BLUE_D,size=11.5)
    s+=rect(615,55,570,580,fill=GREEN,stroke=GREEN_D,sw=1.3)
    s+=txt(900,82,'DOCKER COMPOSE',size=13,weight='bold',color=GREEN_D)
    s+=box_label(670,120,460,55,['Client :3000'],WHITE,GREEN_D,size=12)
    s+=box_label(670,215,460,55,['Nginx :80 (SPA fallback)'],WHITE,GREEN_D,size=12)
    s+=box_label(670,310,460,55,['Backend :8080'],WHITE,GREEN_D,size=12)
    s+=box_label(670,405,460,55,['PostgreSQL :5432'],WHITE,GREEN_D,size=12)
    s+=box_label(670,510,460,60,['Internal Docker Network'],GRAY,LINE,size=11)
    for y in [175,270,365,460]:
        s+=line(900,y,900,y+40,marker='arrowG')
    s+=line(315,155,315,190,marker='arrowB')
    s+=line(315,230,315,265,marker='arrowB')
    s+=txt(620,680,'Source of truth: docker-compose.yml / frontend/nginx.conf (ports 3000:80, 8080:8080)',size=10,color=MUTED)
    return wrap(W,H,s)

def d42():
    s=''
    W,H=1240,700
    s=rect(55,70,520,500,fill=BLUE,stroke=BLUE_D,sw=1.3)
    s+=txt(315,98,'RUNTIME / DEV PROFILE',size=13,weight='bold',color=BLUE_D)
    for i,l in enumerate(['.env -> dotenv-java','DB_URL / DB_USERNAME','GROQ_API_KEY','server.port=${PORT:8085}','PostgreSQL :5432']):
        s+=box_label(110,130+i*75,410,50,l,WHITE,BLUE_D,size=11)
    s+=rect(615,70,570,500,fill=GREEN,stroke=GREEN_D,sw=1.3)
    s+=txt(900,98,'TEST PROFILE (@Profile test)',size=13,weight='bold',color=GREEN_D)
    for i,l in enumerate(['src/test/resources/','application.properties','jdbc:h2:mem:testdb','create-drop / server.port=0','172 backend tests']):
        s+=box_label(670,130+i*75,460,50,l,WHITE,GREEN_D,size=11)
    s+=box_label(390,630,460,50,['Secrets excluded from repository: .env.example only'],AMBER,AMBER_D,size=11)
    return wrap(W,H,s)
