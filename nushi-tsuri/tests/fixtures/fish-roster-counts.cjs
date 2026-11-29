// Independent expectations for the public catalogue. Aquarium-only mutations
// are deliberately absent from the species and ordinary-fish totals.
const ordinaryFresh = 42;
const ordinarySea = 33;
const legendary = 7;
const ordinary = ordinaryFresh + ordinarySea;

module.exports = {ordinaryFresh, ordinarySea, ordinary, total: ordinary + legendary};
