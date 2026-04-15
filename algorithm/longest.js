function longest(str)
{
    let jumlahKata = 0;
    let hasilKata = "";
    let kata = str.split(" ");
    for(let i = 0; i < kata.length; i++)
    {
        if(kata[i].length > jumlahKata)
        {
            jumlahKata = kata[i].length;
            hasilKata = kata[i];
        }
    }
    return hasilKata;
}
// console.log(longest("Saya sangat senang mengerjakan soal algoritma"));