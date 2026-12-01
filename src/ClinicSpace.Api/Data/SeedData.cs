using ClinicSpace.Api.Domain;

namespace ClinicSpace.Api.Data;

/// <summary>Rows from "Practical Exercise Data - Applications Developer B6.xlsx".</summary>
public static class SeedData
{
    public static readonly (string Region, string Site, string Building)[] Locations =
    [
        ("Staffordshire", "Stafford Community Health Hub", "Alder House"),
        ("Staffordshire", "Stafford Community Health Hub", "Birch House"),
        ("Staffordshire", "Cannock Wellbeing Campus", "Cedar House"),
        ("Staffordshire", "Cannock Wellbeing Campus", "Hawthorn House"),
        ("Shropshire", "Shrewsbury Integrated Care Centre", "Rowan House"),
        ("Shropshire", "Shrewsbury Integrated Care Centre", "Willow House"),
        ("Shropshire", "Oswestry Community Clinic", "Sycamore House"),
        ("Shropshire", "Oswestry Community Clinic", "Beech House"),
        ("West Midlands", "Birmingham South Health Centre", "Chestnut House"),
        ("West Midlands", "Birmingham South Health Centre", "Linden House"),
        ("West Midlands", "Dudley Community Hospital Site", "Maple House"),
        ("West Midlands", "Dudley Community Hospital Site", "Oak House"),
        ("Worcestershire", "Worcester Riverside Clinic", "Ash House"),
        ("Worcestershire", "Worcester Riverside Clinic", "Elm House"),
        ("Worcestershire", "Redditch Health & Wellbeing Centre", "Juniper House"),
        ("Worcestershire", "Redditch Health & Wellbeing Centre", "Yew House"),
        ("Warwickshire", "Nuneaton Wellbeing Hub", "Hazel House"),
        ("Warwickshire", "Nuneaton Wellbeing Hub", "Ivy House"),
        ("Warwickshire", "Leamington Spa Community Clinic", "Heather House"),
        ("Warwickshire", "Leamington Spa Community Clinic", "Bracken House"),
        ("Derbyshire", "Derby City Health Hub", "Fern House"),
        ("Derbyshire", "Derby City Health Hub", "Meadow House"),
        ("Derbyshire", "Chesterfield Community Clinic", "Brook House"),
        ("Derbyshire", "Chesterfield Community Clinic", "Riverside House"),
        ("Nottinghamshire", "Nottingham North Community Centre", "Hilltop House"),
        ("Nottinghamshire", "Nottingham North Community Centre", "Parkview House"),
        ("Nottinghamshire", "Mansfield Health Hub", "Orchard House"),
        ("Nottinghamshire", "Mansfield Health Hub", "Rosewood House"),
        ("Leicestershire", "Leicester Central Clinic", "Stonebridge House"),
        ("Leicestershire", "Leicester Central Clinic", "Kingsgate House"),
        ("Leicestershire", "Loughborough Health Campus", "Queensgate House"),
        ("Leicestershire", "Loughborough Health Campus", "Regent House"),
        ("Northamptonshire", "Northampton East Clinic", "Victoria House"),
        ("Northamptonshire", "Northampton East Clinic", "Churchill House"),
        ("Northamptonshire", "Kettering Community Health Hub", "Cavendish House"),
        ("Northamptonshire", "Kettering Community Health Hub", "Lichfield House"),
        ("Lincolnshire", "Lincoln City Clinic", "Tamworth House"),
        ("Lincolnshire", "Lincoln City Clinic", "Trent House"),
        ("Lincolnshire", "Boston Community Health Centre", "Severn House"),
        ("Lincolnshire", "Boston Community Health Centre", "Avon House"),
        ("Herefordshire", "Hereford Community Clinic", "Meridian House"),
        ("Herefordshire", "Hereford Community Clinic", "Northgate House"),
        ("Herefordshire", "Ross-on-Wye Health Hub", "Southgate House"),
        ("Herefordshire", "Ross-on-Wye Health Hub", "Westfield House"),
    ];

    public static readonly (string Name, string Email, UserRole Role, string Password)[] Users =
    [
        ("Pat Jones", "pat.jones@example.nhs.uk", UserRole.Admin, "AdminPass!23"),
        ("Aman Singh", "aman.singh@example.nhs.uk", UserRole.Admin, "AdminPass!23"),
        ("Sam Taylor", "sam.taylor@example.nhs.uk", UserRole.Admin, "AdminPass!23"),
        ("Jordan Brown", "jordan.brown@example.nhs.uk", UserRole.Admin, "AdminPass!23"),
        ("Riley Green", "riley.green@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Alex Evans", "alex.evans@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Morgan Wood", "morgan.wood@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Sara Khan", "sara.khan@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Jamie Clarke", "jamie.clarke@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Lee Wilson", "lee.wilson@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Casey Hughes", "casey.hughes@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Taylor Patel", "taylor.patel@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Drew Cooper", "drew.cooper@example.nhs.uk", UserRole.Requester, "Password123!"),
        ("Kai Morris", "kai.morris@example.nhs.uk", UserRole.Requester, "Password123!"),
    ];
}