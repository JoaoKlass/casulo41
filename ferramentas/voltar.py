# traz a pasta jogo/ de uma versão guardada. Vira uma versão nova, para os celulares receberem como atualização
import re,sys,os,subprocess,shutil
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
n=sys.argv[1].strip().lower().replace('versao-','').lstrip('v')
tags=subprocess.run(['git','tag','-l','versao-*'],capture_output=True,text=True,check=True).stdout.split()
if not n.isdigit() or 'versao-'+n not in tags:sys.exit('Essa versão não existe. Versões guardadas: '+', '.join(sorted(tags)))
A='jogo/js/11-conta.js';r=re.compile(r'VERSAO=(\d+)')
nova=max([int(r.search(open(A,encoding='utf-8').read())[1])]+[int(t[7:]) for t in tags if t[7:].isdigit()])+1
shutil.rmtree('jogo');subprocess.run(['git','checkout','versao-'+n,'--','jogo'],check=True)
s=r.sub(f'VERSAO={nova}',open(A,encoding='utf-8').read(),count=1)
s=re.sub(r'NOVIDADES=\[.*?\];',f"NOVIDADES=['O jogo voltou a ser como na versão {n}.'];",s,count=1)
open(A,'w',encoding='utf-8').write(s);print('versão',nova,'igual à',n)
