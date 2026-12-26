# mostra o número da versão atual e, se pedido, escreve as novidades num arquivo
import re,sys,os
s=open(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/jogo/js/11-conta.js',encoding='utf-8').read()
print(re.search(r'VERSAO=(\d+)',s)[1])
if len(sys.argv)>1:
    open(sys.argv[1],'w',encoding='utf-8').write('\n'.join('- '+a for a in re.findall(r"'([^']*)'",re.search(r'NOVIDADES=\[(.*?)\];',s)[1]))+'\n')
