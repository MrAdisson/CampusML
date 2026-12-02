export const vocabulary=[
 ['dérivée partielle','derivee'],['dérivées partielles','derivee'],['rétropropagation','chaine'],['produit scalaire','produit'],['écart-type','ecart-type'],['standardisation','ecart-type'],['logarithme','logarithme'],['exponentielle','exponentielle'],['racine carrée','racine'],['tangente','tangente'],['sécante','secante'],['gradient','gradient'],['variance','variance'],['matrice','matrice'],['vecteur','produit'],['espérance','esperance'],['dérivée','tangente'],['tanh','activation']
];
export function linkConcepts(root,currentPath,known){
 const own=currentPath.split('/')[0]==='math'?currentPath.split('/')[1]:null;
 const nodes=[...root.querySelectorAll('.lesson p,.lesson li,.lesson h3')];
 for(const element of nodes){
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT,{
   acceptNode:node=>node.parentElement.closest('a,code,pre,button,.experiment')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT
  });
  const texts=[];while(walker.nextNode())texts.push(walker.currentNode);
  for(const node of texts){
   const pattern=new RegExp(vocabulary.map(([word])=>word).join('|'),'giu');
   const text=node.textContent;let match,last=0,fragment=document.createDocumentFragment(),changed=false;
   while((match=pattern.exec(text))){
    const id=vocabulary.find(([word])=>word.toLocaleLowerCase('fr')===match[0].toLocaleLowerCase('fr'))?.[1];
    if(!known[id]||id===own||/[\p{L}]/u.test(text[match.index-1]||'')||/[\p{L}]/u.test(text[match.index+match[0].length]||''))continue;
    fragment.append(text.slice(last,match.index));
    const a=document.createElement('a');a.textContent=match[0];a.className='concept-link';
    a.href='#math/'+id+'?depuis='+encodeURIComponent(currentPath);a.title='Ouvrir la notion dans MathClassroom';
    fragment.append(a);last=match.index+match[0].length;changed=true;
   }
   if(changed){fragment.append(text.slice(last));node.replaceWith(fragment);}
  }
 }
}
