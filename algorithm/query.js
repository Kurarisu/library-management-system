function query()
{
    let input = ['xc', 'dz', 'bbb', 'dz'];  
    let query = ['bbb', 'ac', 'dz'];
    let total = [];
    for(let i = 0; i < query.length; i++)
    {
        let hitung = 0;
        for(let j = 0; j < input.length; j++)
        {
            if(query[i] == input[j])
            {
                hitung += 1;
                console.log(hitung);
            }
        }
        total.push(hitung);
        console.log(total);
    }
    return total;
}
// console.log(query());
