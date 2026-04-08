using PesoAPI.Models;

namespace PesoAPI.Tests.Fixtures
{
    public static class TestDataBuilder
    {
        public static Peso CreatePeso(
            string data = "2024-01-01",
            double peso = 80.0)
        {
            return new Peso
            {
                Data = data,
                Peso = peso
            };
        }

        public static List<Peso> CreatePesoList(int count = 3)
        {
            var list = new List<Peso>();
            for (int i = 0; i < count; i++)
            {
                list.Add(CreatePeso(
                    data: DateTime.Now.AddDays(-i).ToString("yyyy-MM-dd"),
                    peso: 80.0 - i * 0.5
                ));
            }
            return list;
        }
    }
}
