function diagonal(matriks) {
  let matriksA = 0;
  let matriksB = 0;
  let hasil = 0;
  let panjang = matriks.length;
  for(let i = 0; i < matriks.length; i++)
  {
      matriksA += matriks[i][i];
      matriksB += (matriks[i][panjang - 1 - i]);
      hasil = matriksA - matriksB;
  }
  return hasil;
  
}
// console.log(diagonal([[1, 2, 0],[4, 5, 6],[7, 8, 9]]))