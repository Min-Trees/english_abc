"""Diagrams 3.1 - 3.4"""
from svgkit import *

def d31():
    s=''
    W,H=1160,690
    s=boundary(255,70,650,570,'ABC English System')
    # left actors
    ax=[95,95,95,95]
    ay=[175,300,430,555]
    labels=['Guest','Student','Teacher / Mentor','Admin']
    for x,y,l in zip(ax,ay,labels):
        s+=actor(x,y-12,l)
    # right external
    s+=actor(1065,300,'Groq AI Cloud')
    # usecases two columns
    left=[(410,155,'Browse Courses / Words'),(410,255,'Register / Login / OTP'),
          (410,355,'Study & Track Progress'),(410,455,'Exam / AI Grading'),
          (410,555,'Gamification / Forum')]
    right=[(755,155,'Placement Test'),(755,255,'Vocabulary SM-2'),
           (755,355,'Personalization Hub'),(755,455,'AI Practice / Agent'),
           (755,555,'Content / Admin Mgmt')]
    for x,y,l in left+right:
        s+=usecase(x,y,205,58,l.split(' / '))
    # actor links
    # guest -> public usecases, authenticated actors -> learning usecases
    links=[(0,155),(0,255),(1,255),(1,355),(1,455),(1,555),(2,555),(3,555)]
    for ai,y in links:
        s+=line(207,ay[ai]-12,410-102,y,marker='arrow')
    # right actor to AI usecases
    s+=line(1008,300,755+102,455,marker='arrow')
    s+=line(1008,300,755+102,255,marker='arrow')
    return wrap(W,H,s)

def d32():
    s=''
    W,H=1160,700
    s=boundary(230,60,720,600,'Personalization & AI (Student)')
    s+=actor(105,310,'Student')
    s+=actor(1080,310,'Groq AI Cloud')
    ucs=[(390,125,['Placement Test','(15 items)']),
         (390,225,['Set Goal &','Daily Minutes']),
         (390,325,['Daily Micro-tasks','(3 tasks)']),
         (390,425,['Mistake Bank','(UserMistake)']),
         (390,525,['Saved Words','SM-2 Review']),
         (730,125,['AI Practice','4 Skills']),
         (730,225,['AI Grading','Writing / Speaking']),
         (730,325,['AI Exercise','Generator']),
         (730,425,['AI Agent','(Chat History)']),
         (730,525,['Story Mode','TestSession'])]
    for x,y,l in ucs:
        s+=usecase(x,y,190,60,l,size=12)
    for y in [125,225,325,425,525]:
        s+=line(145,298,390-95,y,marker='arrow')
        s+=line(1020,298,730+95,y,marker='arrow')
    s+=line(390,425,730,425,dash='5,4',marker='arrowB')
    return wrap(W,H,s)

def d33():
    s=''
    W,H=1180,690
    s=boundary(250,60,690,590,'Teaching & Administration')
    for x,lab in [(100,'Teacher'),(100,'Mentor'),(100,'Admin')]:
        s+=actor(x,{"Teacher":160,"Mentor":330,"Admin":520}[lab],lab)
    ucs=[(425,160,['Author Courses','Lessons / Subtitles']),
         (425,265,['Manage Exercises','Mini-tests']),
         (425,370,['AI Question','Generation']),
         (425,475,['View Submissions','& Progress']),
         (790,160,['Manage Users','Roles / Status']),
         (790,265,['System Statistics']),
         (790,370,['Data Maintenance','(ResetController)']),
         (790,475,['Message Students'])]
    for x,y,l in ucs:
        s+=usecase(x,y,205,62,l,size=12)
    # teacher -> first four
    for y in [160,265,370,475]:
        s+=line(140,148,425-102,y,marker='arrow')
        s+=line(140,318,425-102,y,marker='arrow')
    s+=line(140,508,790+102,475,marker='arrow')
    for y in [160,265,370]:
        s+=line(140,508,790-102,y,marker='arrow')
    return wrap(W,H,s)

def d34():
    s=''
    W,H=1160,700
    tiers=[(60,105,1040,175,'PRESENTATION LAYER',BLUE,BLUE_D),
           (60,330,1040,175,'APPLICATION / BUSINESS LAYER',GREEN,GREEN_D),
           (60,555,1040,125,'DATA & EXTERNAL AI LAYER',AMBER,AMBER_D)]
    for x,y,w,h,label,fill,stroke in tiers:
        s=rect(x,y,w,h,fill=fill,stroke=stroke,sw=1.4)
        s+=txt(x+w/2,y+22,label,size=13,weight='bold',color=stroke)
    top=[(150,155,'React 18 SPA'),(390,155,'Mobile App Shell'),(650,155,'Axios / JWT'),
         (910,155,'Service Worker')]
    mid=[(160,415,'41 Controllers'),(410,415,'39 Services'),(660,415,'Security Filters'),
         (910,415,'Business Modules')]
    bot=[(200,620,'PostgreSQL'),(580,620,'H2 (test)'),(950,620,'Groq AI Cloud')]
    for x,y,l in top:
        s+=box_label(x-90,y-25,180,50,l,fill=WHITE,stroke=BLUE_D,size=12)
    for x,y,l in mid:
        s+=box_label(x-95,y-25,190,50,l,fill=WHITE,stroke=GREEN_D,size=12)
    for x,y,l in bot:
        s+=box_label(x-95,y-25,190,50,l,fill=WHITE,stroke=AMBER_D,size=12)
    for x in [160,410,660,910]:
        s+=line(x,280,x,330,marker='arrowB')
    for x in [160,410,660,910]:
        s+=line(x,505,505 if x<500 else 660,555,marker='arrowB')
    s+=line(505,555,200,595,marker='arrowG')
    s+=line(660,555,580,595,marker='arrowG')
    s+=line(660,555,950,595,marker='arrowG')
    return wrap(W,H,s)
