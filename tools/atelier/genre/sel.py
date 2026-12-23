import csv,collections,random,json
random.seed(3);gy=json.load(open('../av/gy.json'));ex={k.lstrip('g')[-16:] for k in gy}
out=[]
for s,f in(('train','miap_train.csv'),('test','../oi/open_images_extended_miap_boxes_test.csv'),('validation','../oi/open_images_extended_miap_boxes_val.csv')):
    I=collections.defaultdict(list)
    for r in csv.DictReader(open(f)):I[r['ImageID']].append(r)
    F,M=[],[]
    for i,l in I.items():
        if len(l)!=1 or i in ex:continue
        r=l[0];g=r['GenderPresentation'];w,h=float(r['XMax'])-float(r['XMin']),float(r['YMax'])-float(r['YMin'])
        if r['AgePresentation'] not in('Middle','Older') or 'Predominantly' not in g or r['IsGroupOf']=='1' or r['IsDepictionOf']=='1':continue
        if h<.6 or w<.3:continue
        if w/h<.55:continue # portrait : le visage est grand
        (F if 'Femin' in g else M).append([s,i,1 if 'Femin' in g else -1,float(r['XMin']),float(r['YMin']),w,h])
    random.shuffle(F);random.shuffle(M);print(s,len(F),len(M));n=3300 if s=='train' else 700;out+=F[:n]+M[:n]
random.shuffle(out);json.dump(out,open('sel.json','w'));print(len(out),collections.Counter((o[0],o[2]) for o in out))
