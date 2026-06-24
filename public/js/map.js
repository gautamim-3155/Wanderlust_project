const map = new maplibregl.Map({
    container: "map",
    style:
      `https://api.maptiler.com/maps/streets/style.json?key=${mapToken}`,

    center: coordinates,
    zoom: 9,
});
// new maplibregl.Marker()
//     .setLngLat([coordinates])
//     .addTo(map);
const marker = new maplibregl.Marker({ color: "red" })
    .setLngLat(coordinates)
    .setPopup(
        new maplibregl.Popup({ offset: 25 })
        .setHTML(
            `<h4>${listingLocation}</h4>
             <p>Exact Location Provided after booking</p>`
        )
    )
    .addTo(map);