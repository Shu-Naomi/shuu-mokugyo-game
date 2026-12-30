// Independent expectations for the public catalogue. Aquarium-only mutations
// are deliberately absent from the species and ordinary-fish totals.
const ordinaryFresh = 50;
const ordinarySea = 55;
const legendary = 11;
const ordinary = ordinaryFresh + ordinarySea;

module.exports = {ordinaryFresh, ordinarySea, ordinary, total: ordinary + legendary};
