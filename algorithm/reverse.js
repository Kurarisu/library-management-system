function reverseWord(str)
{
    let kata = [];
    let angka = [];
    for(let i = 0; i < str.length; i++)
    {
        if(isNaN(str[i]))
        {
            kata.push(str[i]);
            console.log(kata);
        }else{
            angka.push(str[i]);
            console.log(angka);
        }
    }
    kata.reverse();
    kata = kata.join("") + angka.join("");
    return kata;
}
//  console.log(reverseWord("hello1"));